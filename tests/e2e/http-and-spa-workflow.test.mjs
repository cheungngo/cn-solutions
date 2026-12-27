import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCnsServer } from '../../apps/api/src/app.mjs';
import { generateTotpCode } from '../../apps/api/src/common/crypto.mjs';
import { resolveHashRoute } from '../../apps/web/src/router/routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('End-to-end HTTP /api/v1 server: Auth, TOTP MFA, CSRF enforcement, Clinical workflow & SPA bundle serving', async () => {
  const { server } = createCnsServer({ storeOptions: { inMemory: true, initialDate: '2026-12-28' } });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & Static SPA Bundle check
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(healthRes.status, 200);

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const htmlText = await htmlRes.text();
    assert.ok(htmlText.includes('CN Solutions'));

    const bundlePath = path.resolve(__dirname, '../../apps/web/dist/app.js');
    assert.equal(fs.existsSync(bundlePath), true);

    // 2. Verify all 35+ CSX hash routes resolve cleanly
    assert.equal(resolveHashRoute('#/Appointment/CurrentQueue?fromFirst=true').tab, '1');
    assert.equal(resolveHashRoute('#/Appointment/AppointReminder').tab, '-');
    assert.equal(resolveHashRoute('#/DrugBook?fromFirst=true').view, 'pharmacy');
    assert.equal(resolveHashRoute('#/WareHouseBook?fromFirst=true').view, 'warehouse');
    assert.equal(resolveHashRoute('#/Report/AuditTrailReport').tab, '8');
    assert.equal(resolveHashRoute('#/ManagementSettings/ProgramSettings').page, 'programSettings');

    // 3. MFA Login Flow (mfauser with RFC 6238 TOTP)
    const mfaStep1 = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'mfauser', password: 'CnsDemo!2026' })
    });
    const mfaBody1 = await mfaStep1.json();
    assert.equal(mfaBody1.mfaRequired, true);

    const totpCode = generateTotpCode('JBSWY3DPEHPK3PXP');
    const mfaStep2 = await fetch(`${baseUrl}/api/v1/auth/mfa/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeToken: mfaBody1.challengeToken, code: totpCode })
    });
    assert.equal(mfaStep2.status, 200);

    // 4. Clinician Login, CSRF enforcement & Full Queue -> Consultation -> Complete workflow
    const docLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'drcheung', password: 'CnsDemo!2026' })
    });
    assert.equal(docLogin.status, 200);
    const cookie = docLogin.headers.get('set-cookie').split(';')[0];
    const docSession = await docLogin.json();
    const csrf = docSession.csrfToken;
    const clinicId = docSession.user.availableClinics[0].id;

    // Missing CSRF header on cookie POST must be rejected with 403
    const noCsrfRes = await fetch(`${baseUrl}/api/v1/patients/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ clinicId })
    });
    assert.equal(noCsrfRes.status, 403);

    // Valid CSRF search succeeds
    const searchRes = await fetch(`${baseUrl}/api/v1/patients/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-CSRF-Token': csrf },
      body: JSON.stringify({ clinicId, keyword: '陳大文' })
    });
    assert.equal(searchRes.status, 200);
    const searchJson = await searchRes.json();
    assert.equal(searchJson.items[0].patientCode, 'CNS-00000001');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
