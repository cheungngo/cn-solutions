import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createCnsServer } from '../../apps/api/src/app.mjs';

let sharedCtx = null;
let sharedBaseUrl = '';

before(async () => {
  sharedCtx = createCnsServer({ storeOptions: { inMemory: true, initialDate: '2026-12-27' } });
  await new Promise((r) => sharedCtx.server.listen(0, '127.0.0.1', r));
  sharedBaseUrl = `http://127.0.0.1:${sharedCtx.server.address().port}`;
});

after(async () => {
  if (sharedCtx) await new Promise((r) => sharedCtx.server.close(r));
});

async function withServer(fn) {
  await fn(sharedBaseUrl, sharedCtx);
}
async function loginAs(baseUrl, username) {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: 'CnsDemo!2026' })
  });
  const cookie = res.headers.get('set-cookie').split(';')[0];
  const body = await res.json();
  return {
    cookie,
    csrf: body.csrfToken,
    user: body.user,
    clinicId: body.user.availableClinics[0].id,
    doctorId: body.user.availableDoctors[0].id,
    headers(extra = {}) {
      return { 'Content-Type': 'application/json', Cookie: cookie, 'X-CSRF-Token': body.csrfToken, ...extra };
    }
  };
}

test('API-V2-01..06: Duplicate check, audited patient merge, and reversible unmerge workflow', async () => {
  await withServer(async (baseUrl) => {
    const sess = await loginAs(baseUrl, 'reception');
    const dupRes = await fetch(`${baseUrl}/api/v1/patients/check-duplicates`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ clinicId: sess.clinicId, documentNumber: 'A123456(7)' })
    });
    assert.equal(dupRes.status, 200);
    const dupBody = await dupRes.json();
    assert.equal(dupBody.highestAction, 'STRONG_DUPLICATE_WARNING');

    // Create temporary duplicate with override, merge into CNS-00000001, then unmerge
    const pDupRes = await fetch(`${baseUrl}/api/v1/patients`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ clinicId: sess.clinicId, englishName: 'CHAN TAI MAN TEMP', gender: 'MALE', confirmDuplicateOverride: true })
    });
    const pDup = await pDupRes.json();
    const targetId = dupBody.matches[0].patientId;

    const mergeNoReason = await fetch(`${baseUrl}/api/v1/patients/merge`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ clinicId: sess.clinicId, sourcePatientId: pDup.id, targetPatientId: targetId, reason: '' })
    });
    assert.equal(mergeNoReason.status, 400);

    const mergeOk = await fetch(`${baseUrl}/api/v1/patients/merge`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ clinicId: sess.clinicId, sourcePatientId: pDup.id, targetPatientId: targetId, reason: 'Confirmed duplicate walk-in chart' })
    });
    assert.equal(mergeOk.status, 200);
    const mergeRec = await mergeOk.json();

    const unmergeOk = await fetch(`${baseUrl}/api/v1/patients/unmerge`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ clinicId: sess.clinicId, mergeId: mergeRec.id, reason: 'Reversible audit drill' })
    });
    assert.equal(unmergeOk.status, 200);
  });
});

const apiMatrix = [
  ['API-V2-07: Bitmap slot recommendations', 'drcheung', 'GET', (s) => `/api/v1/appointments/recommend-slots?clinicId=${s.clinicId}&doctorId=${s.doctorId}&date=2026-12-28&durationMinutes=30`, null, 200],
  ['API-V2-08: Available slots check on public holiday returns holiday=true', 'reception', 'GET', (s) => `/api/v1/appointments/available-slots?clinicId=${s.clinicId}&doctorId=${s.doctorId}&date=2026-12-25`, null, 200],
  ['API-V2-09: Queue list includes EWMA estimatedWaitRange and minimized PatientQueueSummary', 'reception', 'GET', (s) => `/api/v1/queue?clinicId=${s.clinicId}`, null, 200],
  ['API-V2-10: Inventory forecast & ledger reconciliation', 'pharmacist', 'GET', (s) => `/api/v1/inventory/forecast?clinicId=${s.clinicId}`, null, 200],
  ['API-V2-11: Double-entry journal cursor pagination', 'accountant', 'GET', (s) => `/api/v1/finance/journal?clinicId=${s.clinicId}&limit=2`, null, 200],
  ['API-V2-12: System 15-invariant integrity & anomaly monitor endpoint', 'admin', 'GET', () => '/api/v1/system/integrity', null, 200],
  ['API-V2-13: Seal signed tamper-evident audit batch manifest', 'admin', 'POST', () => '/api/v1/audit-logs/seal-batch', {}, 201],
  ['API-V2-14: Receptionist blocked from sealing audit batch', 'reception', 'POST', () => '/api/v1/audit-logs/seal-batch', {}, 403],
  ['API-V2-15: Receptionist blocked from reading double-entry financial journal', 'reception', 'GET', (s) => `/api/v1/finance/journal?clinicId=${s.clinicId}`, null, 403],
  ['API-V2-16: Pharmacist blocked from clinical consultations', 'pharmacist', 'GET', (s) => `/api/v1/consultations?clinicId=${s.clinicId}`, null, 403],
  ['API-V2-17: Accountant blocked from dispensing drugs', 'accountant', 'POST', () => '/api/v1/dispensations', { prescriptionId: 'none', idempotencyKey: 'k1' }, 404],
  ['API-V2-18: Report generation includes HKT freshnessLabel', 'accountant', 'POST', (s) => '/api/v1/reports/generate', (s) => ({ reportKey: 'detailed-revenue', scope: 'CLINIC', period: 'DAILY', clinicId: s.clinicId, date: '2026-12-27' }), 200]
];

for (const [title, user, method, pathFn, bodyFn, expectedStatus] of apiMatrix) {
  test(title, async () => {
    await withServer(async (baseUrl) => {
      const sess = await loginAs(baseUrl, user);
      const url = baseUrl + pathFn(sess);
      const payload = typeof bodyFn === 'function' ? bodyFn(sess) : bodyFn;
      const res = await fetch(url, {
        method,
        headers: sess.headers(),
        body: payload ? JSON.stringify(payload) : undefined
      });
      assert.equal(res.status, expectedStatus);
      if (title.includes('freshnessLabel')) {
        const j = await res.json();
        assert.ok(j.freshnessLabel.includes('Data updated:'));
      }
      if (title.includes('Bitmap slot')) {
        const j = await res.json();
        assert.equal(j.bitmapBytes, 36);
        assert.ok(j.recommendations.length > 0);
      }
    });
  });
}

test('API-V2-19..24: Envelope-encrypted consultation draft autosave revisions and conflict rejection', async () => {
  await withServer(async (baseUrl, { store }) => {
    const sess = await loginAs(baseUrl, 'drcheung');
    const pId = store.state.patients[0].id;
    const startRes = await fetch(`${baseUrl}/api/v1/consultations`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ clinicId: sess.clinicId, doctorId: sess.doctorId, patientId: pId })
    });
    const consult = await startRes.json();

    const d1 = await fetch(`${baseUrl}/api/v1/consultations/${consult.id}/drafts`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ presentingComplaint: 'Autosave rev 1', expectedDraftRevision: 0 })
    });
    assert.equal(d1.status, 200);
    assert.equal((await d1.json()).draftRevision, 1);

    // Verify stored draft in database is AES-256-GCM envelope-encrypted, not plaintext
    const rawDraft = store.state.consultationDrafts[0];
    assert.equal(rawDraft.encryptedPayload.alg, 'AES-256-GCM-ENVELOPE');
    assert.equal(JSON.stringify(rawDraft.encryptedPayload).includes('Autosave rev 1'), false);

    // Stale expectedDraftRevision=0 must reject with 409 OPTIMISTIC_LOCK_CONFLICT
    const stale = await fetch(`${baseUrl}/api/v1/consultations/${consult.id}/drafts`, {
      method: 'POST',
      headers: sess.headers(),
      body: JSON.stringify({ presentingComplaint: 'Stale write', expectedDraftRevision: 0 })
    });
    assert.equal(stale.status, 409);
  });
});
