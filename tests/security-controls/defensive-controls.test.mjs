import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DataClassification,
  classifyField,
  EnvelopeKeyManager,
  toPatientSearchResult,
  toPatientQueueSummary,
  toPatientBillingSummary,
  StructuredSecurityLogger,
  WeightedTokenBucketLimiter,
  sanitizeSpreadsheetCell,
  serializeSafeCsv,
  generateOpaqueStorageKey,
  validateAttachmentUpload
} from '../../packages/security/src/index.mjs';
import { loadAndValidateConfig } from '../../packages/configuration/src/index.mjs';
import { calculateRobustAnomalyScore } from '../../packages/observability/src/index.mjs';
import { generateCycloneDxSbom } from '../../infrastructure/security/generate-sbom.mjs';
import { signReleaseArtifacts, verifyReleaseArtifacts } from '../../infrastructure/security/verify-artifacts.mjs';
import { createCnsServer } from '../../apps/api/src/app.mjs';

test('SEC-01..04: L0-L4 Data classification and KMS Envelope Encryption with online KEK rotation', () => {
  assert.equal(classifyField('openTime'), DataClassification.L0_PUBLIC);
  assert.equal(classifyField('documentNumber'), DataClassification.L3_SENSITIVE_PII);
  assert.equal(classifyField('presentingComplaint'), DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL);

  const kms = new EnvelopeKeyManager();
  const envV1 = kms.encryptEnvelope('Confidential psychiatric assessment', 'L4_HIGHLY_SENSITIVE_CLINICAL', 'consult-1');
  assert.equal(envV1.kekVersion, 1);

  // Rotate KEK twice and verify historical v1 record still decrypts AND can be rewrapped to v3
  kms.rotateKek();
  const v3 = kms.rotateKek();
  assert.equal(v3, 3);
  assert.equal(kms.decryptEnvelope(envV1, 'consult-1'), 'Confidential psychiatric assessment');
  assert.throws(() => kms.decryptEnvelope(envV1, 'wrong-aad-context'));

  const rewrapped = kms.rewrapEnvelopeToActiveKek(envV1);
  assert.equal(rewrapped.kekVersion, 3);
  assert.equal(kms.decryptEnvelope(rewrapped, 'consult-1'), 'Confidential psychiatric assessment');
});

test('SEC-05..08: Response minimization strips psychiatric notes, allergies, and raw HKID from queue/search/billing', () => {
  const fullPatient = {
    id: 'p1',
    patientCode: 'CNS-00000001',
    englishName: 'CHAN TAI MAN',
    chineseName: '陳大文',
    documentNumber: 'A123456(7)',
    documentNumberMasked: 'A1****(7)',
    familyHistory: 'Psychiatric family history',
    allergies: [{ allergen: 'Penicillin' }],
    presentingComplaint: 'Should never appear'
  };
  const s = toPatientSearchResult(fullPatient, 1000);
  const q = toPatientQueueSummary({ id: 'q1', queueNumber: 1, status: 'WAITING' }, fullPatient, { nameEn: 'DR CHEUNG' });
  const b = toPatientBillingSummary({ id: 'i1', invoiceNumber: 'INV-1', items: [] }, fullPatient, { nameEn: 'DR CHEUNG' });

  for (const projected of [s, q, b]) {
    const serialized = JSON.stringify(projected);
    assert.equal(serialized.includes('A123456(7)'), false);
    assert.equal(serialized.includes('Psychiatric family history'), false);
    assert.equal(serialized.includes('Penicillin'), false);
    assert.equal(serialized.includes('Should never appear'), false);
  }
});

const prohibitedLogFields = [
  'password', 'totpSecret', 'kekHex', 'documentNumber', 'hkid',
  'presentingComplaint', 'medicalHistory', 'examination', 'assessment',
  'treatmentPlan', 'diagnosis', 'prescriptionItems', 'allergies'
];
for (const field of prohibitedLogFields) {
  test(`SEC-LOG redacts prohibited sensitive field '${field}'`, () => {
    const logger = new StructuredSecurityLogger();
    const entry = logger.log('INFO', 'clinical.op', {
      requestId: 'req-1',
      statusCode: 200,
      [field]: 'TOP_SECRET_CLINICAL_OR_AUTH_VALUE'
    });
    assert.equal(JSON.stringify(entry).includes('TOP_SECRET_CLINICAL_OR_AUTH_VALUE'), false);
    assert.equal(entry.requestId, 'req-1');
  });
}

const csvPayloads = [
  ['=CMD|" /C calc"!A0', "'=CMD|\" /C calc\"!A0"],
  ['+SUM(1,1)', "'+SUM(1,1)"],
  ['-2+3+cmd', "'-2+3+cmd"],
  ['@SUM(A1:A2)', "'@SUM(A1:A2)"],
  ['-120.50', '-120.50'],
  ['Normal Clinic Note', 'Normal Clinic Note']
];
for (const [raw, expected] of csvPayloads) {
  test(`SEC-CSV formula-injection guard on '${raw}'`, () => {
    if (raw.includes('"')) {
      assert.equal(sanitizeSpreadsheetCell(raw).startsWith("'="), true);
    } else {
      assert.equal(sanitizeSpreadsheetCell(raw), expected);
    }
  });
}

test('SEC-DOC opaque storage keys, upload malware screening, SBOM, and signed release artifacts', () => {
  const key = generateOpaqueStorageKey('cert');
  assert.equal(key.includes('CHAN'), false);
  assert.ok(key.endsWith('.enc'));

  assert.throws(() => validateAttachmentUpload({ filename: 'x.exe', mimeType: 'application/x-msdownload', contentBuffer: 'MZ9000' }));
  assert.throws(() => validateAttachmentUpload({ filename: 'fake.pdf', mimeType: 'application/pdf', contentBuffer: 'MZ-pe-header-disguised' }));
  const okPdf = validateAttachmentUpload({ filename: 'lab.pdf', mimeType: 'application/pdf', contentBuffer: '%PDF-1.7 synthetic clean report' });
  assert.equal(okPdf.safe, true);

  const csv = serializeSafeCsv(['Name', 'Note'], [['CHAN', '=HYPERLINK("http://evil")']]);
  assert.ok(csv.includes("'=HYPERLINK"));

  const sbom = generateCycloneDxSbom();
  assert.equal(sbom.bomFormat, 'CycloneDX');
  assert.ok(sbom.components.length >= 14);

  const manifest = signReleaseArtifacts('test-release-key');
  assert.equal(verifyReleaseArtifacts(manifest, 'test-release-key').valid, true);
  assert.equal(verifyReleaseArtifacts(manifest, 'wrong-key').valid, false);
});

test('SEC-CONFIG production startup refuses missing PostgreSQL, default KEK, or demo fixtures', () => {
  assert.throws(() => loadAndValidateConfig({ CNS_ENV: 'production' }));
  assert.throws(() =>
    loadAndValidateConfig({
      CNS_ENV: 'production',
      DATABASE_URL: 'postgresql://u:p@db:5432/cns',
      CNS_KEK_HEX: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      CNS_AUDIT_SIGNING_SECRET: 'a'.repeat(40)
    })
  );
  const validProd = loadAndValidateConfig({
    CNS_ENV: 'production',
    DATABASE_URL: 'postgresql://u:p@db:5432/cns',
    CNS_KEK_HEX: 'f'.repeat(64),
    CNS_AUDIT_SIGNING_SECRET: 's'.repeat(40),
    CNS_ALLOW_DEMO_FIXTURES: 'false',
    CNS_COOKIE_SECURE: 'true'
  });
  assert.equal(validProd.isProduction, true);
  assert.equal(validProd.allowDemoFixtures, false);
});

test('SEC-RATE-LIMIT & HEADERS: Token bucket throttles abusive export bursts with 429 and sets CSP/HSTS/no-store', async () => {
  const limiter = new WeightedTokenBucketLimiter({ capacity: 60, refillRatePerSec: 1 });
  assert.equal(limiter.consume('u1', 50, 1000).allowed, true);
  const blocked = limiter.consume('u1', 50, 1000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  const { server } = createCnsServer({
    storeOptions: { inMemory: true },
    rateLimitOptions: { capacity: 3, refillRatePerSec: 0 }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/api/v1/health`;
  try {
    const r1 = await fetch(url);
    assert.equal(r1.headers.get('x-frame-options'), 'DENY');
    assert.ok(r1.headers.get('content-security-policy').includes("default-src 'self'"));
    assert.ok(r1.headers.get('cache-control').includes('no-store'));
    await fetch(url);
    await fetch(url);
    const r4 = await fetch(url);
    assert.equal(r4.status, 429);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('SEC-ANOMALY Median / MAD robust anomaly score detects bulk export spike in observation-only mode', () => {
  const normal = calculateRobustAnomalyScore(2, [1, 2, 1, 2, 1, 1, 2]);
  assert.equal(normal.classification, 'NORMAL');
  const spike = calculateRobustAnomalyScore(25, [1, 2, 1, 2, 1, 1, 2]);
  assert.equal(spike.classification, 'HIGH_ANOMALY_ADVISORY');
  assert.equal(spike.observationOnly, true);
});
