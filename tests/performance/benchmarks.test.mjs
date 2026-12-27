import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PatientSearchIndex,
  rankPatientCandidate,
  AvailabilityBitmap,
  recommendAppointmentSlots,
  StablePriorityQueue,
  rebuildIncrementalReportProjections
} from '../../packages/algorithms/src/index.mjs';
import { computeVirtualWindow } from '../../apps/web/src/composables/usePatientContext.mjs';
import { createInitialSeedState } from '../../database/prisma/seed.mjs';

// Build 10,000 synthetic patients once for p95 latency benchmark (< 50 ms target from Section 4.1)
const synthetic10k = Array.from({ length: 10000 }, (_, i) => ({
  id: `p-${i + 1}`,
  patientCode: `CNS-${String(i + 1).padStart(8, '0')}`,
  englishName: `PATIENT SURNAME${i % 200} GIVEN${i}`,
  chineseName: `測試${i}`,
  mobile: `9${String(1000000 + i).slice(0, 7)}`,
  documentNumber: `A${String(1000000 + i)}`,
  active: true
}));
const index10k = new PatientSearchIndex();
index10k.rebuild(synthetic10k);

const perfQueries = [
  'CNS-00008421',
  'CNS-00000001',
  '91004321',
  'A1007777',
  'GIVEN9912',
  '測試8888',
  'SURNAME42'
];

for (const q of perfQueries) {
  test(`PERF-SEARCH 10,000-patient indexed query '${q}' completes well under 50 ms target`, () => {
    const t0 = performance.now();
    const cands = index10k.retrieveCandidates(q, 100);
    const ranked = cands
      .map((p) => ({ id: p.id, s: rankPatientCandidate(p, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 20);
    const elapsedMs = performance.now() - t0;
    assert.ok(ranked.length >= 1);
    assert.ok(elapsedMs < 50, `Expected <50ms, took ${elapsedMs.toFixed(2)}ms`);
  });
}

test('PERF-BITMAP 6 doctors x 365 days raw bitmap memory footprint is exactly 78,840 bytes', () => {
  const bitmaps = Array.from({ length: 6 * 365 }, () => new AvailabilityBitmap(9 * 60, 21 * 60));
  const totalBytes = bitmaps.reduce((s, b) => s + b.byteLength(), 0);
  assert.equal(totalBytes, 78840);
});

test('PERF-BITMAP slot availability & recommendation completes under 15 ms', () => {
  const bm = new AvailabilityBitmap(9 * 60, 21 * 60);
  bm.markRangeUnavailable(10 * 60, 11 * 60);
  const t0 = performance.now();
  const recs = recommendAppointmentSlots({ bitmap: bm, durationMinutes: 15, topK: 5 });
  const elapsed = performance.now() - t0;
  assert.equal(recs.length, 5);
  assert.ok(elapsed < 15);
});

test('PERF-HEAP 2,000-patient priority queue insert & pop cycle completes under 35 ms', () => {
  const pq = new StablePriorityQueue();
  const t0 = performance.now();
  for (let i = 0; i < 2000; i++) {
    pq.insert({
      id: `q-${i}`,
      urgency: i % 50 === 0 ? 'URGENT' : 'ROUTINE',
      appointmentId: i % 2 === 0 ? `a-${i}` : null,
      arrivedAtMs: 1000000 + i,
      queueNumber: i + 1
    });
  }
  let popped = 0;
  while (pq.size > 0) {
    pq.pop();
    popped++;
  }
  const elapsed = performance.now() - t0;
  assert.equal(popped, 2000);
  assert.ok(elapsed < 35);
});

test('PERF-VIRTUALIZE 50,000-row patient list virtual window mounts < 30 DOM rows', () => {
  const rows = Array.from({ length: 50000 }, (_, i) => i);
  const win = computeVirtualWindow(rows, { scrollTop: 40000, rowHeight: 40, viewportHeight: 480, overscan: 5 });
  assert.ok(win.visibleItems.length <= 25);
  assert.equal(win.totalHeightPx, 2000000);
});

test('PERF-PROJECTIONS incremental financial projection rebuild completes under 25 ms', () => {
  const state = createInitialSeedState('2026-12-27');
  const t0 = performance.now();
  const proj = rebuildIncrementalReportProjections(state);
  const elapsed = performance.now() - t0;
  assert.ok(proj.reportDailyClinic.length >= 1);
  assert.ok(elapsed < 25);
});
