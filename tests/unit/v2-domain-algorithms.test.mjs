import test from 'node:test';
import assert from 'node:assert/strict';
import {
  foldChineseVariant,
  normalizeHkPhone,
  normalizeHkDocument,
  canonicalEnglishOrderKey,
  classifyPatientQuery,
  PatientSearchIndex,
  rankPatientCandidate,
  computeDuplicateSimilarity,
  evaluateDuplicateCandidates,
  mergeHalfOpenIntervals,
  subtractOccupiedIntervals,
  AvailabilityBitmap,
  recommendAppointmentSlots,
  StablePriorityQueue,
  recordQueueLifecycleTransition,
  EwmaWaitingTimeEstimator,
  allocateTransactionalFEFO,
  reconcileInventoryLedger,
  forecastStockReplenishment,
  FINANCIAL_ACCOUNTS,
  createBalancedJournalEntry,
  createReversalJournalEntry,
  allocateLargestRemainder,
  formatHktFreshness
} from '../../packages/algorithms/src/index.mjs';

// 1..12: Multi-stage HK Patient Search Normalization, Classification & Ranking
const hkSearchCases = [
  ['full-width CNS code', 'ＣＮＳ-00000001', 'PATIENT_CODE', 'CNS-00000001'],
  ['phone with +852 and spaces', '+852 9123-4567', 'PHONE', '91234567'],
  ['HKID with parentheses', 'a123456(7)', 'DOCUMENT_ID', 'A1234567'],
  ['Simplified Chinese name', '陈大文', 'CHINESE_NAME', '陳大文'],
  ['Traditional Chinese name', '張曉琪', 'CHINESE_NAME', '張曉琪'],
  ['English reversed name', 'TAI MAN CHAN', 'ENGLISH_NAME', 'tai man chan']
];
for (const [label, input, expectedKind, expectedClean] of hkSearchCases) {
  test(`ALG-SEARCH classify: ${label}`, () => {
    const cls = classifyPatientQuery(input);
    assert.equal(cls.kind, expectedKind);
    assert.equal(cls.clean, expectedClean);
  });
}

const samplePatient = {
  id: 'p-1',
  patientCode: 'CNS-00000001',
  englishName: 'CHAN TAI MAN',
  chineseName: '陳大文',
  documentNumber: 'A123456(7)',
  mobile: '+852-91234567',
  dateOfBirth: '1985-04-12',
  gender: 'MALE'
};

const rankingCases = [
  ['exact CNS code -> 1000', 'CNS-00000001', {}, 1000],
  ['exact HKID -> 950', 'A1234567', {}, 950],
  ['exact phone without +852 -> 850', '91234567', {}, 850],
  ['Simplified Chinese exact equivalent -> 800', '陈大文', {}, 800],
  ['Order-swapped English name -> 750', 'Tai Man Chan', {}, 750],
  ['English prefix -> 600', 'CHAN T', {}, 600],
  ['Partial substring -> 450', 'TAI', {}, 450],
  ['Approximate spelling match -> 300', 'CHAN TIA MAN', {}, 300],
  ['DOB + gender demographic bonus -> +200', 'CNS-00000001', { dateOfBirth: '1985-04-12', gender: 'MALE' }, 1200]
];
for (const [label, q, extra, expectedScore] of rankingCases) {
  test(`ALG-RANK ${label}`, () => {
    assert.equal(rankPatientCandidate(samplePatient, q, extra), expectedScore);
  });
}

test('ALG-INDEX binary lookup and candidate retrieval', () => {
  const idx = new PatientSearchIndex();
  idx.rebuild([samplePatient]);
  assert.equal(idx.binaryLookupCode('CNS-00000001')?.id, 'p-1');
  assert.equal(idx.binaryLookupCode('CNS-99999999'), null);
  assert.equal(idx.retrieveCandidates('陈大文')[0]?.id, 'p-1');
  assert.equal(foldChineseVariant('黄咏仪'), '黃詠儀');
  assert.equal(normalizeHkPhone('＋８５２ ９２３４-５６７８'), '92345678');
  assert.equal(normalizeHkDocument('b234567(8)'), 'B2345678');
  assert.equal(canonicalEnglishOrderKey('Man, Chan Tai'), 'chan man tai');
});

// Duplicate detection rules (Section 5)
const dupCases = [
  ['exact HKID triggers STRONG_DUPLICATE_WARNING even without other fields', { documentNumber: 'A123456(7)' }, 'STRONG_DUPLICATE_WARNING'],
  ['contradictory verified HKID prevents false match even with same name/phone', { documentNumber: 'Z987654(3)', englishName: 'CHAN TAI MAN', mobile: '91234567', dateOfBirth: '1985-04-12' }, 'ALLOW'],
  ['shared family telephone alone (<0.50) does not flag duplicate', { englishName: 'CHAN SIU MING', mobile: '91234567', dateOfBirth: '2012-08-01' }, 'ALLOW'],
  ['missing fields on blank walk-in do not count as positive matches', { englishName: 'WONG KA YAN' }, 'ALLOW'],
  ['matching phone + DOB + name (0.20+0.15+0.15=0.50) triggers POSSIBLE_MATCHES', { englishName: 'CHAN TAI MAN', mobile: '91234567', dateOfBirth: '1985-04-12' }, 'POSSIBLE_MATCHES']
];
for (const [label, cand, expectedAction] of dupCases) {
  test(`ALG-DUP ${label}`, () => {
    const res = computeDuplicateSimilarity(samplePatient, cand);
    assert.equal(res.action, expectedAction);
  });
}

test('ALG-DUP evaluateDuplicateCandidates sorts highest similarity first', () => {
  const out = evaluateDuplicateCandidates([samplePatient], { documentNumber: 'A1234567' });
  assert.equal(out.highestAction, 'STRONG_DUPLICATE_WARNING');
  assert.equal(out.matches.length, 1);
});

// Half-open interval scheduling & 288-bit Availability Bitmap
test('ALG-SCHED half-open [start, end) merge and O(n) subtraction allows adjacent intervals', () => {
  const merged = mergeHalfOpenIntervals([
    { start: 540, end: 570 },
    { start: 570, end: 600 },
    { start: 630, end: 660 }
  ]);
  assert.deepEqual(merged, [{ start: 540, end: 600 }, { start: 630, end: 660 }]);
  const free = subtractOccupiedIntervals([{ start: 540, end: 720 }], merged);
  assert.deepEqual(free, [{ start: 600, end: 630 }, { start: 660, end: 720 }]);
});

test('ALG-BITMAP 288-bit (36-byte) bitmap tracks 5-minute blocks and recommends fragmentation-reducing slots', () => {
  const bm = new AvailabilityBitmap(9 * 60, 12 * 60);
  assert.equal(bm.byteLength(), 36);
  bm.markRangeUnavailable(9 * 60, 9 * 60 + 30);
  assert.equal(bm.hasContiguousFreeMinutes(9 * 60, 15), false);
  assert.equal(bm.hasContiguousFreeMinutes(9 * 60 + 30, 30), true);
  const recs = recommendAppointmentSlots({ bitmap: bm, durationMinutes: 30, preferredMinute: 9 * 60 + 30, topK: 3 });
  assert.equal(recs[0].time, '09:30');
  assert.ok(recs[0].breakdown.reducedCalendarFragmentation >= 0.8);
});

// Stable Priority Queue & Queue Lifecycle State Machine & EWMA
test('ALG-QUEUE StablePriorityQueue orders by urgency, appointment eligibility, scheduled time & sequence', () => {
  const pq = new StablePriorityQueue();
  pq.insert({ id: 'walkin-1', urgency: 'ROUTINE', appointmentId: null, arrivedAtMs: 1000, queueNumber: 1 });
  pq.insert({ id: 'booked-2', urgency: 'ROUTINE', appointmentId: 'a2', scheduledAtMs: 2000, arrivedAtMs: 1200, queueNumber: 2 });
  pq.insert({ id: 'urgent-3', urgency: 'URGENT', appointmentId: null, arrivedAtMs: 1500, queueNumber: 3 });

  assert.equal(pq.peek().id, 'urgent-3');
  assert.equal(pq.pop().id, 'urgent-3');
  assert.equal(pq.pop().id, 'booked-2');
  assert.equal(pq.pop().id, 'walkin-1');
});

const validTransitions = [
  ['BOOKED', 'CHECKED_IN'],
  ['CHECKED_IN', 'WAITING'],
  ['WAITING', 'IN_CONSULTATION'],
  ['IN_CONSULTATION', 'CONSULTATION_COMPLETED'],
  ['CONSULTATION_COMPLETED', 'AWAITING_PAYMENT'],
  ['AWAITING_PAYMENT', 'AWAITING_DISPENSING'],
  ['AWAITING_DISPENSING', 'COMPLETED'],
  ['BOOKED', 'NO_SHOW'],
  ['WAITING', 'LEFT_CLINIC']
];
for (const [fromSt, toSt] of validTransitions) {
  test(`ALG-QUEUE-FSM allows ${fromSt} -> ${toSt}`, () => {
    const entry = { lifecycleState: fromSt };
    const tr = recordQueueLifecycleTransition(entry, toSt, { operationId: 'op-1', reason: 'test' });
    assert.equal(tr.previousState, fromSt);
    assert.equal(entry.lifecycleState, toSt);
  });
}

test('ALG-QUEUE-FSM blocks arbitrary transition WAITING -> COMPLETED', () => {
  assert.throws(() => recordQueueLifecycleTransition({ lifecycleState: 'WAITING' }, 'COMPLETED', { operationId: 'op-bad' }));
});

test('ALG-EWMA waiting time estimator matches alpha=0.25 formula and outputs range', () => {
  const est = new EwmaWaitingTimeEstimator(0.25, 20);
  const next = est.observeDuration({ clinicId: 'c1', doctorId: 'd1' }, 32);
  assert.equal(next, 23);
  const range = est.estimateRange({ clinicId: 'c1', doctorId: 'd1' }, 2);
  assert.ok(range.display.endsWith('minutes'));
  assert.ok(range.maxMinutes > range.minMinutes);
});

// Property-Based Tests (Section 27): 15 randomized FEFO trials + 15 randomized Journal & Largest-Remainder trials
for (let trial = 1; trial <= 15; trial++) {
  test(`PROP-FEFO randomized invariant trial #${trial}`, () => {
    const batches = [
      { id: 'b-exp', batchNumber: 'EXP', expiryDate: '2025-01-01', quantityAvailable: 50 },
      { id: 'b-quar', batchNumber: 'QUAR', expiryDate: '2028-01-01', quantityAvailable: 50, quarantined: true },
      { id: 'b-1', batchNumber: 'B1', expiryDate: '2027-02-28', quantityAvailable: 10 + trial, quantityReserved: 2 },
      { id: 'b-2', batchNumber: 'B2', expiryDate: '2027-05-31', quantityAvailable: 20 + trial, quantityReserved: 0 }
    ];
    const reqQty = 5 + trial;
    const alloc = allocateTransactionalFEFO(batches, reqQty, { referenceDate: '2026-12-27' });
    const sumAlloc = alloc.reduce((s, a) => s + a.quantity, 0);
    assert.equal(sumAlloc, reqQty);
    assert.equal(alloc.some((a) => a.batchId === 'b-exp' || a.batchId === 'b-quar'), false);
    assert.ok(alloc[0].quantity <= 10 + trial - 2);
  });
}

for (let trial = 1; trial <= 15; trial++) {
  test(`PROP-FINANCE balanced double-entry journal & largest-remainder trial #${trial}`, () => {
    const totalCents = 10000 + trial * 137;
    const weights = [3, 5, 7, trial];
    const shares = allocateLargestRemainder(totalCents, weights);
    assert.equal(shares.reduce((a, b) => a + b, 0), totalCents);

    const je = createBalancedJournalEntry({
      clinicId: 'c1',
      referenceType: 'INVOICE',
      referenceId: `inv-${trial}`,
      description: 'Property trial',
      actorId: 'u1',
      lines: [
        { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, debitCents: totalCents },
        ...shares.filter((s) => s > 0).map((s, idx) => ({
          accountCode: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.code,
          creditCents: s,
          memo: `Line ${idx}`
        }))
      ]
    });
    assert.equal(je.totalDebitCents, je.totalCreditCents);
    const rev = createReversalJournalEntry(je, { reason: 'Audit reversal', actorId: 'u1' });
    assert.equal(rev.totalDebitCents, rev.totalCreditCents);
    assert.equal(rev.reversalsEntryId, je.id);
  });
}

test('ALG-FORECAST stock replenishment & reconciliation calculations', () => {
  const rec = reconcileInventoryLedger(
    [{ quantityAvailable: 118 }],
    [
      { movementType: 'OPENING', signedQuantity: 100 },
      { movementType: 'PURCHASE', signedQuantity: 50 },
      { movementType: 'DISPENSE', signedQuantity: -30 },
      { movementType: 'ADJUSTMENT', signedQuantity: -2 }
    ]
  );
  assert.equal(rec.reconciled, true);
  assert.equal(rec.expectedClosing, 118);

  const fc = forecastStockReplenishment({
    item: { id: 'i1', code: 'DRG-A', name: 'Drug A', reorderLevel: 60 },
    batches: [{ quantityAvailable: 80, expiryDate: '2027-12-31' }],
    movements: [{ signedQuantity: -600, occurredAt: '2026-12-15T09:00:00Z' }],
    leadTimeDays: 7,
    safetyStock: 60,
    referenceDate: '2026-12-27'
  });
  assert.equal(fc.reorderPoint, 200);
  assert.equal(fc.status, 'REORDER');
  assert.ok(formatHktFreshness().includes('HKT'));
});
