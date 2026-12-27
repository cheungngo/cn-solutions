// Section 7: Stable Binary-Heap Priority Queue, Formal Queue State Machine & EWMA Waiting-Time Estimator

const URGENCY_RANK = Object.freeze({
  URGENT: 1,
  PRIORITY: 2,
  ROUTINE: 3
});

export function compareQueuePriority(a, b) {
  // 1. Explicit clinician-assigned urgency (never psychiatric diagnosis)
  const uA = URGENCY_RANK[a.urgency || 'ROUTINE'] || 3;
  const uB = URGENCY_RANK[b.urgency || 'ROUTINE'] || 3;
  if (uA !== uB) return uA - uB;

  // 2. Appointment eligibility (booked appointment vs walk-in)
  const apptEligA = a.appointmentId ? 0 : 1;
  const apptEligB = b.appointmentId ? 0 : 1;
  if (apptEligA !== apptEligB) return apptEligA - apptEligB;

  // 3. Scheduled appointment time
  if (a.scheduledAtMs && b.scheduledAtMs && a.scheduledAtMs !== b.scheduledAtMs) {
    return a.scheduledAtMs - b.scheduledAtMs;
  }

  // 4. Waiting-time adjustment & 5. Check-in timestamp
  const effArriveA = (a.arrivedAtMs || 0) - (a.waitAdjustmentMs || 0);
  const effArriveB = (b.arrivedAtMs || 0) - (b.waitAdjustmentMs || 0);
  if (effArriveA !== effArriveB) return effArriveA - effArriveB;

  // 6. Unique deterministic queue sequence number
  return (a.queueNumber || 0) - (b.queueNumber || 0);
}

export class StablePriorityQueue {
  constructor(compareFn = compareQueuePriority) {
    this.compare = compareFn;
    this.heap = [];
    this.indexById = new Map();
  }

  get size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0] || null;
  }

  insert(item) {
    if (this.indexById.has(item.id)) {
      return this.update(item);
    }
    this.heap.push(item);
    const idx = this.heap.length - 1;
    this.indexById.set(item.id, idx);
    this._siftUp(idx);
  }

  pop() {
    if (this.heap.length === 0) return null;
    const top = this.heap[0];
    this.indexById.delete(top.id);
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.indexById.set(last.id, 0);
      this._siftDown(0);
    }
    return top;
  }

  update(item) {
    const idx = this.indexById.get(item.id);
    if (idx === undefined) return this.insert(item);
    this.heap[idx] = item;
    this._siftUp(idx);
    this._siftDown(this.indexById.get(item.id));
  }

  toSortedArray() {
    return [...this.heap].sort(this.compare);
  }

  _swap(i, j) {
    const a = this.heap[i];
    const b = this.heap[j];
    this.heap[i] = b;
    this.heap[j] = a;
    this.indexById.set(b.id, i);
    this.indexById.set(a.id, j);
  }

  _siftUp(idx) {
    let i = idx;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.heap[i], this.heap[parent]) < 0) {
        this._swap(i, parent);
        i = parent;
      } else break;
    }
  }

  _siftDown(idx) {
    let i = idx;
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      if (left < n && this.compare(this.heap[left], this.heap[smallest]) < 0) smallest = left;
      if (right < n && this.compare(this.heap[right], this.heap[smallest]) < 0) smallest = right;
      if (smallest !== i) {
        this._swap(i, smallest);
        i = smallest;
      } else break;
    }
  }
}

// Section 7.2: Formal Queue Lifecycle State Machine
export const FORMAL_QUEUE_TRANSITIONS = Object.freeze({
  BOOKED: ['CHECKED_IN', 'CANCELLED', 'NO_SHOW'],
  CHECKED_IN: ['WAITING', 'CANCELLED'],
  WAITING: ['CALLING', 'IN_CONSULTATION', 'LEFT_CLINIC', 'CANCELLED'],
  CALLING: ['WAITING', 'IN_CONSULTATION', 'LEFT_CLINIC', 'CANCELLED'],
  IN_CONSULTATION: ['CONSULTATION_COMPLETED', 'POST_CONSULTATION'],
  CONSULTATION_COMPLETED: ['AWAITING_PAYMENT', 'AWAITING_DISPENSING', 'COMPLETED'],
  POST_CONSULTATION: ['AWAITING_PAYMENT', 'AWAITING_DISPENSING', 'COMPLETED'],
  AWAITING_PAYMENT: ['AWAITING_DISPENSING', 'COMPLETED'],
  AWAITING_DISPENSING: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
  LEFT_CLINIC: []
});

export function recordQueueLifecycleTransition(entry, nextState, { operationId, reason = null, timestamp = new Date().toISOString() }) {
  const prevState = entry.lifecycleState || entry.status || 'WAITING';
  const allowed = FORMAL_QUEUE_TRANSITIONS[prevState] || [];
  if (!allowed.includes(nextState)) {
    const err = new Error(`Illegal queue transition: ${prevState} -> ${nextState}`);
    err.code = 'INVALID_QUEUE_TRANSITION';
    throw err;
  }
  entry.lifecycleState = nextState;
  entry.transitionHistory = entry.transitionHistory || [];
  const transitionRecord = {
    previousState: prevState,
    newState: nextState,
    serverTimestamp: timestamp,
    operationId,
    reason
  };
  entry.transitionHistory.push(transitionRecord);
  return transitionRecord;
}

// Section 7.3: Exponentially Weighted Moving Average (EWMA) Waiting-Time Estimator
export class EwmaWaitingTimeEstimator {
  constructor(alpha = 0.25, defaultMinutes = 18) {
    this.alpha = alpha;
    this.defaultMinutes = defaultMinutes;
    this.estimates = new Map(); // key: clinicId|doctorId|type|isFollowUp
  }

  _key({ clinicId, doctorId = 'ALL', appointmentType = 'GENERAL', isFollowUp = false }) {
    return `${clinicId}|${doctorId}|${appointmentType}|${isFollowUp ? 'FU' : 'NEW'}`;
  }

  observeDuration(ctx, actualDurationMinutes) {
    const dur = Math.max(3, Math.min(180, Number(actualDurationMinutes)));
    const key = this._key(ctx);
    const prev = this.estimates.get(key) ?? this.defaultMinutes;
    const next = this.alpha * dur + (1 - this.alpha) * prev;
    this.estimates.set(key, next);
    return Number(next.toFixed(2));
  }

  estimateRange(ctx, waitingAheadCount = 1) {
    const avgPerPatient = this.estimates.get(this._key(ctx)) ?? this.defaultMinutes;
    const count = Math.max(0, Number(waitingAheadCount));
    if (count === 0) return { minMinutes: 0, maxMinutes: 5, display: '0–5 minutes', ewmaDuration: Number(avgPerPatient.toFixed(1)) };
    const center = count * avgPerPatient;
    const minMinutes = Math.max(5, Math.round((center * 0.8) / 5) * 5);
    const maxMinutes = Math.max(minMinutes + 10, Math.round((center * 1.25) / 5) * 5);
    return {
      minMinutes,
      maxMinutes,
      ewmaDuration: Number(avgPerPatient.toFixed(1)),
      display: `${minMinutes}–${maxMinutes} minutes`
    };
  }
}
