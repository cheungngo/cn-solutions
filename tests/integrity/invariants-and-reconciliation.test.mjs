import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialSeedState } from '../../database/prisma/seed.mjs';
import { INVARIANT_CATALOG, runFullIntegritySuite } from '../../packages/integrity/src/reconciliation-engine.mjs';

for (const invId of INVARIANT_CATALOG) {
  test(`INTEGRITY-CLEAN ${invId} passes on clean seeded v2.0.0 state`, () => {
    const state = createInitialSeedState('2026-12-27');
    const report = runFullIntegritySuite(state);
    assert.equal(report.invariantStatus[invId], 'PASS');
  });
}

const faultInjections = [
  ['INT-001 detects duplicate patient code', (s) => { s.patients.push({ ...s.patients[0], id: 'dup-id' }); }, 'INT-001'],
  ['INT-002 detects amendment missing mandatory reason', (s) => {
    s.consultations[0].version = 2;
    s.consultationVersions.push({ consultationId: s.consultations[0].id, versionNumber: 2, amendmentReason: '' });
  }, 'INT-002'],
  ['INT-003 detects missing version in consultation chain', (s) => { s.consultations[0].version = 3; }, 'INT-003'],
  ['INT-004 detects negative batch stock', (s) => { s.stockBatches[0].quantityAvailable = -1; }, 'INT-004'],
  ['INT-005 detects unrecorded stock balance drift vs movements', (s) => { s.stockBatches[0].quantityAvailable += 99; }, 'INT-005'],
  ['INT-006 detects Dangerous Drug register discrepancy', (s) => { s.controlledDrugEntries[0].signedQuantity = 5; }, 'INT-006'],
  ['INT-007 detects unbalanced double-entry journal entry', (s) => { s.journalEntries[0].lines[0].debitCents += 1; }, 'INT-007'],
  ['INT-008 detects invoice total / allocation mismatch', (s) => { s.invoices[0].outstandingCents = 500; }, 'INT-008'],
  ['INT-009 detects overlapping active doctor appointments', (s) => { s.appointments.push({ ...s.appointments[0], id: 'overlap-1' }); }, 'INT-009'],
  ['INT-010 detects dispensation referencing nonexistent prescription', (s) => { s.dispensations.push({ id: 'd-bad', prescriptionId: 'missing-rx' }); }, 'INT-010'],
  ['INT-011 detects wiped audit trail', (s) => { s.auditLogs = []; }, 'INT-011'],
  ['INT-012 detects tampered audit event action payload', (s) => { s.auditLogs[0].action = 'FORGED_ACTION'; }, 'INT-012'],
  ['INT-012 detects invalid signed audit manifest rootHash', (s) => { s.auditManifests[0].rootHash = '0000'; }, 'INT-012'],
  ['INT-013 detects clinical document referencing nonexistent consultation', (s) => { s.clinicalDocuments.push({ id: 'doc-bad', consultationId: 'missing-c' }); }, 'INT-013'],
  ['INT-014 detects invalid outbox processing status', (s) => { s.outboxEvents.push({ id: 'ob-bad', status: 'CORRUPT_STATE' }); }, 'INT-014'],
  ['INT-015 detects unresolved backup verification failure', (s) => { s.lastBackupVerification.unresolvedErrors = 2; }, 'INT-015']
];

for (const [label, mutate, expectedInvariant] of faultInjections) {
  test(`INTEGRITY-FAULT ${label}`, () => {
    const state = createInitialSeedState('2026-12-27');
    mutate(state);
    const report = runFullIntegritySuite(state);
    assert.equal(report.healthy, false);
    assert.equal(report.invariantStatus[expectedInvariant], 'FAIL');
  });
}
