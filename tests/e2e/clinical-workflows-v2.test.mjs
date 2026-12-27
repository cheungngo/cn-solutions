import test from 'node:test';
import assert from 'node:assert/strict';
import { PatientContextGuard, createDebouncer } from '../../apps/web/src/composables/usePatientContext.mjs';
import { ROUTE_REGISTRY, resolveHashRoute } from '../../apps/web/src/router/routes.mjs';
import { TransactionalStore } from '../../apps/api/src/database/store.mjs';
import { createCnsDomainEngine } from '../../apps/api/src/modules/engine.mjs';
import { runWorkerCycle } from '../../apps/worker/src/index.mjs';

test('E2E-CTX-01: PatientContextGuard discards late response from Patient A after switching to Patient B', () => {
  const guard = new PatientContextGuard();
  const ticketA = guard.switchPatient('patient-A');
  const ticketB = guard.switchPatient('patient-B');

  assert.equal(ticketA.signal.aborted, true);
  assert.equal(guard.isCurrent(ticketA), false);
  assert.equal(guard.isCurrent(ticketB), true);
});

test('E2E-CTX-02: Debouncer coalesces rapid keystrokes and supports clean cancellation', async () => {
  let count = 0;
  const deb = createDebouncer(() => { count += 1; }, 20);
  deb.schedule();
  deb.schedule();
  deb.schedule();
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(count, 1);
  deb.schedule();
  deb.cancel();
  await new Promise((r) => setTimeout(r, 35));
  assert.equal(count, 1);
});

// Verify all registered routes in ROUTE_REGISTRY resolve deterministically (20 route checks)
for (const entry of ROUTE_REGISTRY.slice(0, 22)) {
  test(`E2E-ROUTE resolves #${entry.pattern} -> ${entry.view}`, () => {
    const resolved = resolveHashRoute(`#${entry.pattern}`);
    assert.equal(resolved.view, entry.view);
  });
}

test('E2E-FULL-JOURNEY: Walk-in -> Autosave EMR -> Finalize -> FEFO DD Dispense -> Payment -> Worker Cycle -> 15/15 Integrity PASS', async () => {
  const store = new TransactionalStore({ inMemory: true, initialDate: '2026-12-27' });
  const engine = createCnsDomainEngine(store);
  const rec = engine._buildActorForTest(store.state.users.find((u) => u.username === 'reception').id);
  const doc = engine._buildActorForTest(store.state.users.find((u) => u.username === 'drcheung').id);
  const pharm = engine._buildActorForTest(store.state.users.find((u) => u.username === 'pharmacist').id);
  const clinicId = store.state.clinics[0].id;
  const doctorId = store.state.doctors[0].id;

  // 1. Register new patient
  const patient = await engine.createPatient(rec, {
    clinicId,
    englishName: 'HO KA YAN',
    chineseName: '何嘉欣',
    gender: 'FEMALE',
    mobile: '96112233'
  });

  // 2. Walk-in check-in
  const q = await engine.checkInPatient(rec, { clinicId, doctorId, patientId: patient.id }, 'e2e-q-1');

  // 3. Start consultation & autosave 2 encrypted draft revisions
  const consult = await engine.createOrSaveDraftConsultation(doc, {
    clinicId,
    doctorId,
    patientId: patient.id,
    queueEntryId: q.id
  });
  await engine.autosaveConsultationDraft(doc, consult.id, { presentingComplaint: 'Acute panic attack', expectedDraftRevision: 0 });
  await engine.autosaveConsultationDraft(doc, consult.id, { assessment: 'Panic disorder', expectedDraftRevision: 1 });

  // 4. Finalize with Dangerous Drug (LORAZEPAM 1MG DD) & Specialist Consultation Charge
  const ddDrug = store.state.inventoryItems[2];
  const fin = await engine.finalizeConsultation(doc, consult.id, {
    diagnoses: [{ codeSystem: 'HKCTT', code: 'HKCTT-F41.0', term: 'Panic disorder', isPrimary: true }],
    prescriptionItems: [{ inventoryItemId: ddDrug.id, drugName: ddDrug.name, quantity: 7 }],
    billItems: [
      { category: 'Consultation', description: 'Specialist Consultation', quantity: 1, unitPriceCents: 120000 },
      { category: 'Medication', description: ddDrug.name, quantity: 7, unitPriceCents: ddDrug.unitSellingCents }
    ]
  });

  // 5. Dispense Dangerous Drug (updates DD register + completes queue dispensing task)
  await engine.dispensePrescription(pharm, { prescriptionId: fin.prescription.id, clinicId }, 'e2e-disp-1');

  // 6. Issue & pay draft bill (posts balanced double-entry journal + completes queue billing task)
  await engine.recordPayment(rec, fin.draftInvoice.id, {
    amountCents: fin.draftInvoice.totalCents,
    method: 'CARD_POS',
    posTerminalCode: 'POS-PH303A-01'
  }, 'e2e-pay-1');

  // 7. Complete queue entry
  const completedQ = await engine.updateQueueState(rec, q.id, 'complete');
  assert.equal(completedQ.status, 'COMPLETED');

  // 8. Run worker cycle (drains outbox, updates projections, verifies all 15 invariants)
  const workerSummary = await runWorkerCycle(store);
  assert.equal(workerSummary.integrity.healthy, true);
  assert.equal(workerSummary.integrity.passedInvariants, 15);
  assert.equal(workerSummary.finance.reconciled, true);
});
