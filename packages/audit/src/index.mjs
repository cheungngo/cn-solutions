// Section 17: Tamper-Evident Audit Event Chain & Signed Immutable Batch Manifests
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_SIGNING_SECRET = process.env.CNS_AUDIT_SIGNING_SECRET || 'cns-dev-audit-manifest-signing-key-2026-v2';

const PROHIBITED_AUDIT_NOTES_KEYS = new Set([
  'presentingComplaint', 'medicalHistory', 'examination', 'assessment', 'treatmentPlan', 'renderedHtml'
]);

export function computeAuditEventHash(eventWithoutHash) {
  const canonical = JSON.stringify({
    eventSequence: eventWithoutHash.eventSequence,
    eventId: eventWithoutHash.eventId,
    serverTimestamp: eventWithoutHash.serverTimestamp,
    organizationId: eventWithoutHash.organizationId,
    clinicReference: eventWithoutHash.clinicReference,
    actorId: eventWithoutHash.actorId,
    operationReference: eventWithoutHash.operationReference,
    entityType: eventWithoutHash.resourceType ?? eventWithoutHash.entityType,
    entityReference: eventWithoutHash.resourceId ?? eventWithoutHash.entityReference,
    actionType: eventWithoutHash.action ?? eventWithoutHash.actionType,
    previousVersion: eventWithoutHash.previousVersion,
    resultingVersion: eventWithoutHash.resultingVersion,
    transactionReference: eventWithoutHash.transactionReference,
    outcome: eventWithoutHash.result ?? eventWithoutHash.outcome,
    reasonCode: eventWithoutHash.reasonCode,
    previousEventHash: eventWithoutHash.previousEventHash
  });
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

export function appendTamperEvidentAuditEvent(auditStore, params) {
  // Never store raw psychiatric narratives inside audit logs (Section 17.1)
  const cleanFields = (params.changedFields || []).filter((f) => !PROHIBITED_AUDIT_NOTES_KEYS.has(f));

  const lastEvent = auditStore.length > 0 ? auditStore[auditStore.length - 1] : null;
  const eventSequence = lastEvent ? (lastEvent.eventSequence || auditStore.length) + 1 : 1;
  const previousEventHash = lastEvent?.integrityMetadata?.eventHash || 'GENESIS_00000000000000000000000000000000';
  const nowIso = params.occurredAt || new Date().toISOString();
  const eventId = params.id || crypto.randomUUID();

  const draft = {
    id: eventId,
    eventId,
    eventSequence,
    serverTimestamp: nowIso,
    occurredAt: nowIso,
    organizationId: params.organizationId,
    clinicId: params.clinicId || null,
    clinicReference: params.clinicId || null,
    actorId: params.actorId || 'system',
    actorUsername: params.actorUsername || 'system',
    operationReference: params.requestId || crypto.randomUUID(),
    requestId: params.requestId || crypto.randomUUID(),
    entityType: params.resourceType || 'RESOURCE',
    resourceType: params.resourceType || 'RESOURCE',
    entityReference: params.resourceId || null,
    resourceId: params.resourceId || null,
    actionType: params.action,
    action: params.action,
    previousVersion: params.previousVersion ?? null,
    resultingVersion: params.resultingVersion ?? null,
    transactionReference: params.transactionReference || null,
    outcome: params.result || 'SUCCESS',
    result: params.result || 'SUCCESS',
    reasonCode: params.reason ? String(params.reason).slice(0, 180) : null,
    reason: params.reason ? String(params.reason).slice(0, 180) : null,
    changedFields: cleanFields,
    previousEventHash
  };

  const eventHash = computeAuditEventHash(draft);
  const finalized = {
    ...draft,
    integrityMetadata: {
      hashAlgorithm: 'SHA-256',
      previousEventHash,
      eventHash
    }
  };
  auditStore.push(finalized);
  return finalized;
}

export function createSignedAuditBatchManifest(eventsSlice, { batchSequence = 1, signingSecret = DEFAULT_SIGNING_SECRET, archiveDir = null } = {}) {
  if (!Array.isArray(eventsSlice) || eventsSlice.length === 0) {
    throw new Error('Cannot create audit manifest for empty event slice.');
  }
  const ordered = [...eventsSlice].sort((a, b) => a.eventSequence - b.eventSequence);
  const merkleInput = ordered.map((e) => e.integrityMetadata?.eventHash || '').join(':');
  const rootHash = crypto.createHash('sha256').update(merkleInput).digest('hex');

  const payload = {
    batchId: crypto.randomUUID(),
    batchSequence,
    fromSequence: ordered[0].eventSequence,
    toSequence: ordered[ordered.length - 1].eventSequence,
    eventCount: ordered.length,
    firstEventHash: ordered[0].integrityMetadata.eventHash,
    lastEventHash: ordered[ordered.length - 1].integrityMetadata.eventHash,
    rootHash,
    createdAt: new Date().toISOString()
  };

  const signature = crypto
    .createHmac('sha256', signingSecret)
    .update(JSON.stringify(payload))
    .digest('hex');

  const manifest = { ...payload, signatureAlgorithm: 'HMAC-SHA256', signature };

  if (archiveDir) {
    fs.mkdirSync(archiveDir, { recursive: true });
    const archiveFile = path.join(archiveDir, `audit-batch-${String(batchSequence).padStart(6, '0')}.json`);
    fs.writeFileSync(archiveFile, JSON.stringify({ manifest, events: ordered }, null, 2), 'utf8');
  }

  return manifest;
}

export function verifyAuditChainAndManifests(events, manifests = [], signingSecret = DEFAULT_SIGNING_SECRET) {
  const discrepancies = [];
  const ordered = [...events].sort((a, b) => (a.eventSequence || 0) - (b.eventSequence || 0));

  let expectedPrevHash = 'GENESIS_00000000000000000000000000000000';
  let expectedSeq = 1;

  for (const ev of ordered) {
    if (!ev.integrityMetadata) {
      discrepancies.push(`Event ${ev.id} missing integrityMetadata`);
      continue;
    }
    if (ev.eventSequence !== expectedSeq) {
      discrepancies.push(`Sequence gap: expected ${expectedSeq}, found ${ev.eventSequence}`);
    }
    if (ev.integrityMetadata.previousEventHash !== expectedPrevHash) {
      discrepancies.push(`Broken hash link at sequence ${ev.eventSequence}`);
    }
    const recomputed = computeAuditEventHash({ ...ev, previousEventHash: ev.integrityMetadata.previousEventHash });
    if (recomputed !== ev.integrityMetadata.eventHash) {
      discrepancies.push(`Tampered audit payload detected at sequence ${ev.eventSequence}`);
    }
    expectedPrevHash = ev.integrityMetadata.eventHash;
    expectedSeq = ev.eventSequence + 1;
  }

  for (const mf of manifests) {
    const { signature, signatureAlgorithm, ...unsigned } = mf;
    const expectedSig = crypto.createHmac('sha256', signingSecret).update(JSON.stringify(unsigned)).digest('hex');
    if (expectedSig !== signature) {
      discrepancies.push(`Invalid manifest signature on batch ${mf.batchSequence}`);
    }
    const slice = ordered.filter((e) => e.eventSequence >= mf.fromSequence && e.eventSequence <= mf.toSequence);
    if (slice.length !== mf.eventCount) {
      discrepancies.push(`Batch ${mf.batchSequence} event count mismatch (${slice.length} vs ${mf.eventCount})`);
    } else {
      const rootHash = crypto.createHash('sha256').update(slice.map((e) => e.integrityMetadata.eventHash).join(':')).digest('hex');
      if (rootHash !== mf.rootHash) {
        discrepancies.push(`Batch ${mf.batchSequence} rootHash mismatch against operational events`);
      }
    }
  }

  return { valid: discrepancies.length === 0, checkedEvents: ordered.length, checkedManifests: manifests.length, discrepancies };
}
