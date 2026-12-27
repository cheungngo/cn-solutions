// Section 9.2 & 13: Transaction Boundaries, Deterministic Lock Ordering & Capped Exponential Backoff + Jitter Outbox
import crypto from 'node:crypto';

export const OutboxStatus = Object.freeze({
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SUCCEEDED: 'SUCCEEDED',
  RETRY_SCHEDULED: 'RETRY_SCHEDULED',
  DEAD_LETTER: 'DEAD_LETTER'
});

// Deterministic lock ordering helper to eliminate deadlocks when locking multiple stock batches/accounts
export function sortForDeterministicLock(records, keySelector = (r) => r.id) {
  return [...records].sort((a, b) => String(keySelector(a)).localeCompare(String(keySelector(b))));
}

// Section 13.2: Delay = random(0, min(MaxDelay, BaseDelay * 2^Attempt))
export function calculateExponentialBackoffWithJitter(attempt, { baseDelayMs = 1000, maxDelayMs = 64000, randomFn = Math.random } = {}) {
  const exp = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, Math.max(1, attempt)));
  return Math.floor(randomFn() * exp);
}

export function createOutboxRecord({ eventType, clinicId = null, payload = {}, maxAttempts = 6, now = new Date() }) {
  const nowIso = now.toISOString();
  return {
    id: `outbox-${crypto.randomUUID()}`,
    eventType,
    clinicId,
    payloadJson: payload,
    status: OutboxStatus.PENDING,
    attempts: 0,
    maxAttempts,
    nextAttemptAt: nowIso,
    processingStartedAt: null,
    processedAt: null,
    lastError: null,
    createdAt: nowIso
  };
}

export async function processTransactionalOutboxBatch(store, handlers = {}, { now = new Date(), timeoutMs = 5000, staleLockMs = 30000, randomFn = Math.random } = {}) {
  // 1. Recover abandoned PROCESSING jobs whose worker crashed (Section 13.2)
  await store.runInTransaction((state) => {
    for (const job of state.outboxEvents) {
      if (job.status === OutboxStatus.PROCESSING && job.processingStartedAt) {
        if (now.getTime() - new Date(job.processingStartedAt).getTime() > staleLockMs) {
          job.status = OutboxStatus.RETRY_SCHEDULED;
          job.processingStartedAt = null;
          job.lastError = 'Recovered abandoned processing lock';
        }
      }
    }
  });

  // 2. Claim eligible jobs
  const dueIds = await store.runInTransaction((state) => {
    const claimed = [];
    for (const job of state.outboxEvents) {
      const st = job.status || (job.processedAt ? OutboxStatus.SUCCEEDED : OutboxStatus.PENDING);
      job.status = st;
      if (![OutboxStatus.PENDING, OutboxStatus.RETRY_SCHEDULED].includes(st)) continue;
      if (job.nextAttemptAt && new Date(job.nextAttemptAt).getTime() > now.getTime()) continue;
      job.status = OutboxStatus.PROCESSING;
      job.processingStartedAt = now.toISOString();
      job.attempts = (job.attempts || 0) + 1;
      claimed.push(job.id);
    }
    return claimed;
  });

  let succeeded = 0;
  let retried = 0;
  let deadLettered = 0;

  for (const jobId of dueIds) {
    const jobSnapshot = store.read((s) => s.outboxEvents.find((e) => e.id === jobId));
    if (!jobSnapshot) continue;
    const handler = handlers[jobSnapshot.eventType] || handlers['*'];

    try {
      if (handler) {
        await Promise.race([
          Promise.resolve(handler(jobSnapshot, store)),
          new Promise((_, reject) => setTimeout(() => reject(new Error('OUTBOX_JOB_TIMEOUT')), timeoutMs))
        ]);
      }
      await store.runInTransaction((state) => {
        const j = state.outboxEvents.find((e) => e.id === jobId);
        if (j) {
          j.status = OutboxStatus.SUCCEEDED;
          j.processedAt = new Date().toISOString();
          j.processingStartedAt = null;
        }
      });
      succeeded += 1;
    } catch (err) {
      await store.runInTransaction((state) => {
        const j = state.outboxEvents.find((e) => e.id === jobId);
        if (!j) return;
        j.processingStartedAt = null;
        j.lastError = err?.message || 'Unknown worker error';
        const nonRetryable = err?.retryable === false;
        if (nonRetryable || j.attempts >= (j.maxAttempts || 6)) {
          j.status = OutboxStatus.DEAD_LETTER;
          deadLettered += 1;
        } else {
          const delayMs = calculateExponentialBackoffWithJitter(j.attempts, { randomFn });
          j.status = OutboxStatus.RETRY_SCHEDULED;
          j.nextAttemptAt = new Date(now.getTime() + delayMs).toISOString();
          retried += 1;
        }
      });
    }
  }

  return { claimed: dueIds.length, succeeded, retried, deadLettered };
}
