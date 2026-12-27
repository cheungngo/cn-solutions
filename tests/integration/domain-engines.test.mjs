import { getClinicBusinessDate } from '../../packages/utilities/src/index.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TransactionalStore } from '../../apps/api/src/database/store.mjs';
import { createCnsDomainEngine } from '../../apps/api/src/modules/engine.mjs';
import { processDueReminders } from '../../apps/worker/src/reminders/reminder-worker.mjs';

function setupTestEngine(initialDate = '2026-12-28') {
  const store = new TransactionalStore({ inMemory: true, initialDate });
  const engine = createCnsDomainEngine(store);
  const getActor = (username) => {
    const u = store.state.users.find((x) => x.username === username);
    const rolePerms = store.state.roles
      .filter((r) => u.roles.includes(r.name))
      .flatMap((r) => r.permissions);
    return {
      userId: u.id,
      username: u.username,
      displayName: u.displayName,
      organizationId: u.organizationId,
      roles: u.roles,
      permissions: new Set(rolePerms),
      clinicIds: new Set(u.clinicIds),
      doctorIds: new Set(u.doctorIds),
      linkedDoctorId: u.linkedDoctorId,
      restrictPatientData: u.restrictPatientData,
      restrictMedicalRecords: u.restrictMedicalRecords,
      active: true
    };
  };
  return { store, engine, getActor };
}

test('T001, T002, T003 & T023: Patient registration, concurrent numbering, scoped search & optimistic locking', async () => {
  const { store, engine, getActor } = setupTestEngine();
  const reception = getActor('reception');
  const clinicId = store.state.clinics[0].id;

  // T001 & T002: 5 concurrent patient registrations produce unique sequential CNS codes
  const created = await Promise.all(
    [1, 2, 3, 4, 5].map((n) =>
      engine.createPatient(reception, {
        clinicId,
        englishName: `SYNTHETIC PATIENT ${n}`,
        chineseName: `測試病人${n}`,
        gender: 'FEMALE',
        mobile: `9500000${n}`
      })
    )
  );
  const codes = created.map((p) => p.patientCode);
  assert.equal(new Set(codes).size, 5);
  assert.ok(codes.includes('CNS-00000005'));
  assert.ok(codes.includes('CNS-00000009'));

  // T003: Unified search prioritizes exact patient code & restricts cross-clinic unauthorized scope
  const searchRes = await engine.searchPatients(reception, { clinicId, keyword: 'CNS-00000001' });
  assert.equal(searchRes.items[0].patientCode, 'CNS-00000001');
  assert.equal(searchRes.items[0].matchScore, 1000);

  // T023: Optimistic locking rejects stale version update
  const p = created[0];
  const v2 = await engine.updatePatient(reception, p.id, { clinicId, mobile: '96667777', version: 1 });
  assert.equal(v2.version, 2);
  await assert.rejects(
    () => engine.updatePatient(reception, p.id, { clinicId, mobile: '98889999', version: 1 }),
    (err) => err.code === 'OPTIMISTIC_LOCK_CONFLICT'
  );
});

test('T005, T006 & T022: Simultaneous booking conflict protection, duplicate check-in block & rescheduled reminder', async () => {
  const { store, engine, getActor } = setupTestEngine('2026-12-28');
  const reception = getActor('reception');
  const clinicId = store.state.clinics[0].id;
  const doctorId = store.state.doctors[0].id;
  const p1 = store.state.patients[0];
  const p2 = store.state.patients[1];

  // T005: Simultaneous overlapping bookings for the same doctor — exactly one succeeds, one rejects
  const results = await Promise.allSettled([
    engine.createAppointment(reception, {
      clinicId,
      doctorId,
      patientId: p1.id,
      startAt: '2026-12-29T15:00:00+08:00',
      durationMinutes: 30
    }),
    engine.createAppointment(reception, {
      clinicId,
      doctorId,
      patientId: p2.id,
      startAt: '2026-12-29T15:15:00+08:00',
      durationMinutes: 30
    })
  ]);
  const fulfilled = results.filter((r) => r.status === 'fulfilled');
  const rejected = results.filter((r) => r.status === 'rejected');
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].reason.code, 'APPOINTMENT_OVERLAP');

  const appt = fulfilled[0].value;

  // T022: Rescheduling increments version; reminder worker skips old v1 reminder and sends v2
  const updated = await engine.updateAppointment(reception, appt.id, {
    startAt: '2026-12-29T16:00:00+08:00'
  });
  assert.equal(updated.version, 2);
  const remOutcome = await processDueReminders(store, new Date('2026-12-29T10:00:00+08:00'));
  assert.equal(remOutcome.skipped.length, 1);
  assert.equal(remOutcome.dispatched.length, 1);

  // T006: Checking in twice for the same appointment is blocked
  await engine.checkInPatient(reception, { clinicId, patientId: p1.id, appointmentId: appt.id });
  await assert.rejects(
    () => engine.checkInPatient(reception, { clinicId, patientId: p1.id, appointmentId: appt.id }),
    (err) => err.code === 'DUPLICATE_CHECKIN'
  );
});

test('T009, T010, T011, T012 & T017: Clinical record locking, versioned amendments, access restriction & atomic dispensing', async () => {
  const { store, engine, getActor } = setupTestEngine();
  const doctor = getActor('drcheung');
  const admin = getActor('admin');
  const pharmacist = getActor('pharmacist');
  const clinicId = store.state.clinics[0].id;
  const patient = store.state.patients[0];
  const lamotrigine = store.state.inventoryItems[1]; // Available stock = 25

  // T017: Admin with restrictMedicalRecords=true cannot read consultations
  assert.throws(
    () => engine.listConsultations(admin, { clinicId }),
    (err) => err.statusCode === 403
  );

  // T009: Start, finalize, and verify locked Version 1 cannot be overwritten via draft save
  const draft = await engine.createOrSaveDraftConsultation(doctor, {
    clinicId,
    doctorId: store.state.doctors[0].id,
    patientId: patient.id,
    presentingComplaint: 'Initial mood & sleep review',
    assessment: 'Generalized anxiety'
  });
  const fin = await engine.finalizeConsultation(doctor, draft.id, {
    prescriptionItems: [
      { inventoryItemId: lamotrigine.id, drugName: lamotrigine.name, quantity: 15 }
    ],
    billItems: [
      { category: 'Consultation', description: 'Specialist Consultation', quantity: 1, unitPriceCents: 120000 }
    ]
  });
  assert.equal(fin.consultation.status, 'FINALIZED');
  assert.equal(fin.consultation.version, 1);

  await assert.rejects(
    () => engine.createOrSaveDraftConsultation(doctor, { id: draft.id, clinicId, assessment: 'Silent overwrite' }),
    (err) => err.code === 'CONSULTATION_LOCKED'
  );

  // T010: Authorized amendment retains Version 1 and creates Version 2
  const amended = await engine.amendConsultation(doctor, draft.id, {
    assessment: 'Generalized anxiety disorder (HKCTT-F41.1)',
    reason: 'Added standardized HKCTT diagnosis code'
  });
  assert.equal(amended.version, 2);
  assert.equal(amended.versions.length, 2);
  assert.equal(amended.versions[0].assessment, 'Generalized anxiety');
  assert.equal(amended.versions[1].amendmentReason, 'Added standardized HKCTT diagnosis code');

  // T011: Dispensing more than available stock (100 > 25) is rejected cleanly
  await assert.rejects(
    () => engine.stockOut(pharmacist, { clinicId, inventoryItemId: lamotrigine.id, quantity: 100, isDispense: true }),
    (err) => err.code === 'INSUFFICIENT_STOCK'
  );

  // T012: Concurrent stock deductions (15 + 15 against 25 available) never allow negative balance
  const concurrentOut = await Promise.allSettled([
    engine.dispensePrescription(pharmacist, { prescriptionId: fin.prescription.id, clinicId }, 'idem-rx-1'),
    engine.stockOut(pharmacist, { clinicId, inventoryItemId: lamotrigine.id, quantity: 15 })
  ]);
  assert.equal(concurrentOut.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(concurrentOut.filter((r) => r.status === 'rejected').length, 1);

  const afterInv = engine.listInventory(pharmacist, { clinicId, domain: 'PHARMACY' });
  const lamRow = afterInv.items.find((i) => i.id === lamotrigine.id);
  assert.equal(lamRow.stockOnHand, 10);
  assert.equal(lamRow.reconciled, true);
});

test('T014, T015, T016, T018, T019 & T020: Payments idempotency, refunds, exports, permission audits, daily reports & backup restore', async () => {
  const tmpFile = path.join(os.tmpdir(), `cns-test-backup-${Date.now()}.json`);
  const todayHk = getClinicBusinessDate();
  const store = new TransactionalStore({ filePath: tmpFile, inMemory: false, initialDate: todayHk });
  const engine = createCnsDomainEngine(store);

  const getActor = (username) => {
    const u = store.state.users.find((x) => x.username === username);
    const rolePerms = store.state.roles.filter((r) => u.roles.includes(r.name)).flatMap((r) => r.permissions);
    return {
      userId: u.id,
      username: u.username,
      displayName: u.displayName,
      organizationId: u.organizationId,
      roles: u.roles,
      permissions: new Set(rolePerms),
      clinicIds: new Set(u.clinicIds),
      doctorIds: new Set(u.doctorIds),
      linkedDoctorId: u.linkedDoctorId,
      restrictPatientData: u.restrictPatientData,
      restrictMedicalRecords: u.restrictMedicalRecords,
      active: true
    };
  };

  const accountant = getActor('accountant');
  const reception = getActor('reception');
  const admin = getActor('admin');
  const clinicId = store.state.clinics[0].id;
  const patientId = store.state.patients[0].id;

  // Create HK$1,000 invoice
  const inv = await engine.createAndIssueInvoice(accountant, {
    clinicId,
    patientId,
    items: [{ category: 'Consultation', description: 'Specialist Fee', quantity: 1, unitPriceCents: 100000 }],
    discountCents: 0
  });

  // T014: Duplicate payment with same idempotencyKey is not processed twice
  const pay1 = await engine.recordPayment(accountant, inv.id, { amountCents: 100000, method: 'CASH' }, 'pay-idem-001');
  const payDup = await engine.recordPayment(accountant, inv.id, { amountCents: 100000, method: 'CASH' }, 'pay-idem-001');
  assert.equal(pay1.payment.id, payDup.payment.id);
  assert.equal(payDup.invoice.paidCents, 100000);
  assert.equal(payDup.invoice.outstandingCents, 0);

  // T015: Partial refund reconciles invoice totals
  const ref = await engine.refundPayment(accountant, pay1.payment.id, { amountCents: 30000, reason: 'Fee adjustment' }, 'ref-idem-001');
  assert.equal(ref.invoice.paidCents, 70000);
  assert.equal(ref.invoice.creditCents, 30000);
  assert.equal(ref.invoice.outstandingCents, 0);

  // T016: Receptionist without reports.export is blocked from exporting financial report
  await assert.rejects(
    () => engine.generateReport(reception, { reportKey: 'detailed-revenue', clinicId, isExport: true }),
    (err) => err.statusCode === 403
  );
  const exported = await engine.generateReport(accountant, {
    reportKey: 'detailed-revenue',
    scope: 'CLINIC',
    period: 'DAILY',
    clinicId,
    date: todayHk,
    isExport: true
  });
  // T019: Daily report revenue matches underlying transactions (1200 + 1000 + (1000 - 300 credit) = HK$2,900.00 = 290000 cents)
  assert.equal(exported.totals.totalRevenueCents, 290000);

  // T018: Modifying user permissions generates an explicit audit log entry
  const recUser = store.state.users.find((u) => u.username === 'reception');
  await engine.saveAdministrationEntity(admin, 'user', {
    id: recUser.id,
    clinicId,
    roles: ['Receptionist', 'Pharmacist']
  });
  const audits = engine.listAuditLogs(admin, { clinicId, actionFilter: 'USER_PERMISSIONS_OR_PROFILE_UPDATED' });
  assert.ok(audits.length >= 1);

  // T020: Backup snapshot reloads cleanly into a restored store instance
  const restoredStore = new TransactionalStore({ filePath: tmpFile, inMemory: false });
  assert.equal(restoredStore.state.invoices.some((i) => i.id === inv.id), true);
  fs.unlinkSync(tmpFile);
});
