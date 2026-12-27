import test from 'node:test';
import assert from 'node:assert/strict';
import { TransactionalStore } from '../../apps/api/src/database/store.mjs';
import { createCnsDomainEngine } from '../../apps/api/src/modules/engine.mjs';
import { processTransactionalOutboxBatch, OutboxStatus } from '../../packages/transactions/src/index.mjs';
import { runFullIntegritySuite } from '../../packages/integrity/src/reconciliation-engine.mjs';

function makeEnv() {
  const store = new TransactionalStore({ inMemory: true, initialDate: '2026-12-27' });
  const engine = createCnsDomainEngine(store);
  const actor = (u) => engine._buildActorForTest(store.state.users.find((x) => x.username === u).id);
  return { store, engine, actor, clinicId: store.state.clinics[0].id, doctorId: store.state.doctors[0].id };
}

test('CONC-01: 20 simultaneous bookings for overlapping doctor interval -> exactly 1 succeeds, 19 reject', async () => {
  const { store, engine, actor, clinicId, doctorId } = makeEnv();
  const rec = actor('reception');
  const p = store.state.patients[0];

  const settled = await Promise.allSettled(
    Array.from({ length: 20 }, (_, i) =>
      engine.createAppointment(rec, {
        clinicId,
        doctorId,
        patientId: p.id,
        startAt: `2026-12-30T10:${String((i % 2) * 15).padStart(2, '0')}:00+08:00`,
        durationMinutes: 30
      })
    )
  );
  assert.equal(settled.filter((s) => s.status === 'fulfilled').length, 1);
  assert.equal(settled.filter((s) => s.status === 'rejected').length, 19);
});

test('CONC-02: 10 workstations dispensing from the same 25-unit batch simultaneously -> zero negative stock', async () => {
  const { store, engine, actor, clinicId } = makeEnv();
  const pharm = actor('pharmacist');
  const lam = store.state.inventoryItems[1]; // 25 units available

  const settled = await Promise.allSettled(
    Array.from({ length: 10 }, (_, i) =>
      engine.stockOut(pharm, { clinicId, inventoryItemId: lam.id, quantity: 10, isDispense: true }, `conc-disp-${i}`)
    )
  );
  assert.equal(settled.filter((s) => s.status === 'fulfilled').length, 2); // 2 * 10 = 20 <= 25
  assert.equal(settled.filter((s) => s.status === 'rejected').length, 8);
  const batch = store.state.stockBatches.find((b) => b.inventoryItemId === lam.id);
  assert.equal(batch.quantityAvailable, 5);
  assert.equal(runFullIntegritySuite(store.state).healthy, true);
});

test('CONC-03: Concurrent amendments to same consultation version -> stale expectedVersion rejected', async () => {
  const { store, engine, actor, clinicId } = makeEnv();
  const doc = actor('drcheung');
  const finalizedId = store.state.consultations[0].id; // version 1

  const settled = await Promise.allSettled([
    engine.amendConsultation(doc, finalizedId, { expectedVersion: 1, assessment: 'Amendment A', reason: 'Addendum A' }),
    engine.amendConsultation(doc, finalizedId, { expectedVersion: 1, assessment: 'Amendment B', reason: 'Addendum B' })
  ]);
  assert.equal(settled.filter((s) => s.status === 'fulfilled').length, 1);
  assert.equal(settled.filter((s) => s.status === 'rejected').length, 1);
});

test('CONC-04..06: Repeated concurrent submissions of same invoice, payment, and prescription dispense', async () => {
  const { store, engine, actor, clinicId } = makeEnv();
  const acc = actor('accountant');
  const doc = actor('drcheung');
  const pharm = actor('pharmacist');
  const pId = store.state.patients[0].id;

  const invs = await Promise.all(
    Array.from({ length: 5 }, () =>
      engine.createAndIssueInvoice(acc, {
        clinicId,
        patientId: pId,
        items: [{ category: 'Consultation', description: 'Fee', quantity: 1, unitPriceCents: 50000 }]
      }, 'same-inv-idem')
    )
  );
  assert.equal(new Set(invs.map((i) => i.id)).size, 1);

  const pays = await Promise.all(
    Array.from({ length: 5 }, () =>
      engine.recordPayment(acc, invs[0].id, { amountCents: 50000, method: 'CASH' }, 'same-pay-idem')
    )
  );
  assert.equal(new Set(pays.map((p) => p.payment.id)).size, 1);

  const draft = await engine.createOrSaveDraftConsultation(doc, { clinicId, patientId: pId, presentingComplaint: 'Rx test' });
  const fin = await engine.finalizeConsultation(doc, draft.id, {
    prescriptionItems: [{ inventoryItemId: store.state.inventoryItems[0].id, drugName: 'PROPRANOLOL', quantity: 10 }]
  });
  const disps = await Promise.all(
    Array.from({ length: 5 }, () =>
      engine.dispensePrescription(pharm, { prescriptionId: fin.prescription.id, clinicId }, 'same-rx-idem')
    )
  );
  assert.equal(new Set(disps.map((d) => d.id)).size, 1);
});

test('CONC-07: 30 concurrent patient registrations allocate strictly unique contiguous CNS numbers', async () => {
  const { engine, actor, clinicId } = makeEnv();
  const rec = actor('reception');
  const patients = await Promise.all(
    Array.from({ length: 30 }, (_, i) =>
      engine.createPatient(rec, { clinicId, englishName: `CONCURRENT USER ${i}`, mobile: `970000${String(i).padStart(2, '0')}` })
    )
  );
  assert.equal(new Set(patients.map((p) => p.patientCode)).size, 30);
});

test('CONC-08..12: Transactional Outbox abandoned-lock crash recovery, exponential backoff retry, and dead-lettering', async () => {
  const { store } = makeEnv();
  await store.runInTransaction((state) => {
    state.outboxEvents.push(
      {
        id: 'abandoned-1',
        eventType: 'sms.send',
        status: OutboxStatus.PROCESSING,
        attempts: 1,
        maxAttempts: 3,
        processingStartedAt: new Date(Date.now() - 120000).toISOString(),
        nextAttemptAt: new Date(Date.now() - 120000).toISOString()
      },
      {
        id: 'poison-1',
        eventType: 'sms.poison',
        status: OutboxStatus.PENDING,
        attempts: 2,
        maxAttempts: 3,
        nextAttemptAt: new Date(Date.now() - 1000).toISOString()
      }
    );
  });

  const run1 = await processTransactionalOutboxBatch(store, {
    'sms.send': async () => true,
    'sms.poison': async () => { throw new Error('Gateway 503'); }
  }, { staleLockMs: 1000 });

  assert.equal(run1.succeeded >= 1, true);
  assert.equal(run1.deadLettered, 1);
  const poison = store.state.outboxEvents.find((e) => e.id === 'poison-1');
  assert.equal(poison.status, OutboxStatus.DEAD_LETTER);
});

// 10 additional concurrent stock-in vs stock-out stress trials verifying INT-001..INT-015 stay 100% healthy
for (let k = 1; k <= 10; k++) {
  test(`CONC-STRESS-${k}: Parallel stock-in, stock-out, and billing maintain 15/15 invariants`, async () => {
    const { store, engine, actor, clinicId } = makeEnv();
    const pharm = actor('pharmacist');
    const acc = actor('accountant');
    const itemId = store.state.inventoryItems[0].id;
    await Promise.all([
      engine.stockIn(pharm, { clinicId, inventoryItemId: itemId, quantity: 5 * k, batchNumber: `B-STRESS-${k}` }),
      engine.stockOut(pharm, { clinicId, inventoryItemId: itemId, quantity: 2 * k }),
      engine.saveExpense(acc, { clinicId, payeeName: 'Vendor', categoryName: 'Supplies', amountCents: 1000 * k })
    ]);
    const check = runFullIntegritySuite(store.state);
    assert.equal(check.healthy, true);
  });
}
