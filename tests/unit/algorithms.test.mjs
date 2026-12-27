import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPatientCode,
  scorePatientMatch,
  generateTimeSlots,
  resolveDurationMinutes,
  appointmentsOverlap,
  canCompleteQueue,
  allocateFEFO,
  getStockStatus,
  calculateWeightedAverageCostCents,
  calculateInvoice,
  getAvailableReports,
  resolveSettings,
  renderDocumentTemplate
} from '../../packages/utilities/src/index.mjs';
import { canAccess, ROLE_TEMPLATES } from '../../packages/permissions/src/index.mjs';
import { LOCALES, translate } from '../../packages/localization/src/index.mjs';
import { shouldIgnoreShortcutEvent, dispatchScopedShortcut } from '../../apps/web/src/composables/useShortcuts.mjs';
import { createClinicContextState, switchActiveClinic } from '../../apps/web/src/stores/clinicContext.mjs';

test('T004: Appointment conflict detection & time-slot generation (0 MIN default preset)', () => {
  assert.equal(
    appointmentsOverlap(
      new Date('2026-12-01T10:00:00+08:00'),
      new Date('2026-12-01T10:30:00+08:00'),
      new Date('2026-12-01T10:15:00+08:00'),
      new Date('2026-12-01T10:45:00+08:00')
    ),
    true
  );
  assert.equal(
    appointmentsOverlap(
      new Date('2026-12-01T10:00:00+08:00'),
      new Date('2026-12-01T10:30:00+08:00'),
      new Date('2026-12-01T10:30:00+08:00'),
      new Date('2026-12-01T11:00:00+08:00')
    ),
    false
  );
  assert.equal(resolveDurationMinutes(0, 15), 15);
  const slots = generateTimeSlots(9 * 60, 21 * 60, 15, 15);
  assert.equal(slots[0], '09:00');
  assert.equal(slots[slots.length - 1], '20:45');
  assert.equal(slots.length, 48);
});

test('T007: Switching active clinic clears previous patient and queue context', () => {
  const clinics = [{ id: 'c1', code: 'PH303A' }, { id: 'c2', code: 'TST' }];
  const doctors = [{ id: 'd1', clinicIds: ['c1'] }, { id: 'd2', clinicIds: ['c2'] }];
  const ctx = createClinicContextState(clinics, doctors);
  ctx.selectedPatient = { id: 'p1' };
  ctx.selectedQueueEntry = { id: 'q1' };
  ctx.activeDoctorId = 'd1';

  switchActiveClinic(ctx, 'c2', doctors);
  assert.equal(ctx.activeClinicId, 'c2');
  assert.equal(ctx.activeDoctorId, 'ALL');
  assert.equal(ctx.selectedPatient, null);
  assert.equal(ctx.selectedQueueEntry, null);
  assert.deepEqual(ctx.availableDoctors.map((d) => d.id), ['d2']);
});

test('T008: Queue completion requires POST_CONSULTATION and completed/not-required tasks', () => {
  assert.equal(
    canCompleteQueue({
      status: 'POST_CONSULTATION',
      billingStatus: 'COMPLETED',
      dispensingStatus: 'PENDING',
      laboratoryStatus: 'NOT_REQUIRED'
    }),
    false
  );
  assert.equal(
    canCompleteQueue({
      status: 'POST_CONSULTATION',
      billingStatus: 'COMPLETED',
      dispensingStatus: 'COMPLETED',
      laboratoryStatus: 'NOT_REQUIRED'
    }),
    true
  );
});

test('T013 & FEFO: Expired batches excluded and earliest expiry allocated first', () => {
  const batches = [
    { id: 'b-expired', batchNumber: 'EXP', expiryDate: '2026-01-01', receivedAt: '2025-06-01', available: 50, unitCostCents: 100 },
    { id: 'b-later', batchNumber: 'B002', expiryDate: '2027-03-31', receivedAt: '2026-09-01', available: 40, unitCostCents: 100 },
    { id: 'b-sooner', batchNumber: 'B001', expiryDate: '2027-01-31', receivedAt: '2026-08-01', available: 20, unitCostCents: 100 }
  ];
  const alloc = allocateFEFO(batches, 35, '2026-12-27');
  assert.equal(alloc.length, 2);
  assert.deepEqual(
    alloc.map((a) => ({ batchId: a.batchId, quantity: a.quantity })),
    [
      { batchId: 'b-sooner', quantity: 20 },
      { batchId: 'b-later', quantity: 15 }
    ]
  );

  assert.equal(getStockStatus(0, 20), 'OUT_OF_STOCK');
  assert.equal(getStockStatus(12, 20), 'LOW_STOCK');
  assert.equal(getStockStatus(-5, 20), 'RECONCILIATION_REQUIRED');
  assert.equal(calculateWeightedAverageCostCents(100, 500, 50, 800), 600n);
});

test('Invoice monetary calculation, XSS-safe template rendering, and mandatory audit setting', () => {
  const inv = calculateInvoice(
    [
      { description: 'Consultation', quantity: 1n, unitPriceCents: 80000n },
      { description: 'Medication', quantity: 2n, unitPriceCents: 5000n },
      { description: 'Laboratory', quantity: 1n, unitPriceCents: 30000n }
    ],
    10000n,
    80000n
  );
  assert.equal(inv.subtotalCents, 120000n);
  assert.equal(inv.totalCents, 110000n);
  assert.equal(inv.outstandingCents, 30000n);

  const settings = resolveSettings(undefined, { enableAuditLogging: false });
  assert.equal(settings.enableAuditLogging, true);

  const html = renderDocumentTemplate('<p>{{patient.displayName}} {{unknown.field}}</p>', {
    patient: { displayName: '<script>alert(1)</script>' }
  });
  assert.equal(html, '<p>&lt;script&gt;alert(1)&lt;/script&gt; </p>');

  const dailyClinicReports = getAvailableReports('CLINIC', 'DAILY', new Set(ROLE_TEMPLATES.Admin));
  assert.ok(dailyClinicReports.some((r) => r.key === 'detailed-revenue'));
  assert.ok(!dailyClinicReports.some((r) => r.key === 'expenses')); // Expenses is MONTHLY/CUSTOM only
});

test('T021: Chinese IME composition and text inputs block single-key shortcuts', () => {
  let triggered = 0;
  const scopeStack = [{ A: () => { triggered += 1; } }];

  // During Chinese IME composition
  const imeEvent = { key: 'a', isComposing: true, preventDefault() {} };
  assert.equal(shouldIgnoreShortcutEvent(imeEvent, true), true);
  assert.equal(dispatchScopedShortcut(imeEvent, scopeStack, true), false);
  assert.equal(triggered, 0);

  // Inside an input element
  const inputEvent = {
    key: 'a',
    isComposing: false,
    target: { closest: (sel) => (sel.includes('input') ? {} : null) },
    preventDefault() {}
  };
  assert.equal(dispatchScopedShortcut(inputEvent, scopeStack, true), false);
  assert.equal(triggered, 0);

  // Normal workspace keydown
  let prevented = false;
  const normalEvent = {
    key: 'a',
    isComposing: false,
    target: { closest: () => null },
    preventDefault() { prevented = true; }
  };
  assert.equal(dispatchScopedShortcut(normalEvent, scopeStack, true), true);
  assert.equal(triggered, 1);
  assert.equal(prevented, true);
});

test('T024: All 3 locales (zh-Hant, zh-Hans, en) share complete symmetric translation keys', () => {
  function flattenKeys(obj, prefix = '') {
    return Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? flattenKeys(v, `${prefix}${k}.`)
        : [`${prefix}${k}`]
    );
  }
  const hantKeys = flattenKeys(LOCALES['zh-Hant']).sort();
  const hansKeys = flattenKeys(LOCALES['zh-Hans']).sort();
  const enKeys = flattenKeys(LOCALES.en).sort();
  assert.deepEqual(hantKeys, enKeys);
  assert.deepEqual(hansKeys, enKeys);
  assert.equal(translate('zh-Hant', 'modules.pharmacy'), '藥庫資料');
  assert.equal(translate('zh-Hans', 'modules.pharmacy'), '药库资料');
  assert.equal(translate('en', 'modules.pharmacy'), 'Pharmacy');
});

test('T017 (Policy level): RBAC + data-scope policy blocks restricted medical records', () => {
  const adminCtx = {
    userId: 'u-admin',
    organizationId: 'org-1',
    active: true,
    permissions: new Set(['consultations.read', 'patients.read']),
    clinicIds: new Set(['c1']),
    doctorIds: new Set(['d1']),
    restrictPatientData: false,
    restrictMedicalRecords: true
  };
  assert.equal(
    canAccess(adminCtx, 'consultations.read', { organizationId: 'org-1', clinicId: 'c1', category: 'MEDICAL' }),
    false
  );
  assert.equal(
    formatPatientCode(42),
    'CNS-00000042'
  );
  assert.equal(
    scorePatientMatch({ patientCode: 'CNS-00000001', englishName: 'CHAN TAI MAN' }, 'CNS-00000001'),
    100
  );
});
