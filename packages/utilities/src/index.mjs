// Core Business Algorithms (Sections 11, 12, 13, 17, 18, 19, 29, 30)

// 11.1 Patient code formatting
export function formatPatientCode(sequenceNumber, prefix = 'CNS', padLength = 8) {
  const n = BigInt(sequenceNumber);
  if (n <= 0n) throw new Error('Invalid patient sequence number');
  return `${prefix}-${n.toString().padStart(padLength, '0')}`;
}

// 11.2 Unified patient search normalization & priority ranking
export function normalizeSearchTerm(input) {
  return String(input ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
}

export function normalizePhone(input) {
  return String(input ?? '').replace(/[^0-9]/g, '');
}

export function normalizeDocumentId(input) {
  return String(input ?? '').normalize('NFKC').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

export function scorePatientMatch(patient, rawKeyword) {
  const term = normalizeSearchTerm(rawKeyword);
  if (!term) return 0;
  const lower = term.toLowerCase();
  const phoneTerm = normalizePhone(term);
  const docTerm = normalizeDocumentId(term);

  if ((patient.patientCode || '').toLowerCase() === lower) return 100;
  if (docTerm.length >= 4) {
    if (normalizeDocumentId(patient.documentNumber) === docTerm) return 100;
    if (normalizeDocumentId(patient.otherDocumentNumber) === docTerm) return 100;
  }
  if (phoneTerm.length >= 6) {
    if (normalizePhone(patient.mobile) === phoneTerm) return 90;
    if (normalizePhone(patient.telephone) === phoneTerm) return 90;
  }
  const en = (patient.englishName || '').toLowerCase();
  const zh = patient.chineseName || '';
  if (en && en === lower) return 85;
  if (zh && zh === term) return 85;
  if ((en && en.startsWith(lower)) || (zh && zh.startsWith(term))) return 70;
  if ((patient.patientCode || '').toLowerCase().includes(lower)) return 65;
  if ((en && en.includes(lower)) || (zh && zh.includes(term))) return 50;
  if (phoneTerm.length >= 4 && (normalizePhone(patient.mobile).includes(phoneTerm) || normalizePhone(patient.telephone).includes(phoneTerm))) {
    return 55;
  }
  return 0;
}

export function detectDuplicatePatients(existingPatients, candidate) {
  const candDoc = normalizeDocumentId(candidate.documentNumber);
  const candOther = normalizeDocumentId(candidate.otherDocumentNumber);
  const candMobile = normalizePhone(candidate.mobile);
  const candEn = normalizeSearchTerm(candidate.englishName).toLowerCase();
  const candZh = normalizeSearchTerm(candidate.chineseName);

  return existingPatients.filter((p) => {
    if (p.active === false) return false;
    if (candDoc && candDoc.length >= 5 && normalizeDocumentId(p.documentNumber) === candDoc) return true;
    if (candOther && candOther.length >= 5 && normalizeDocumentId(p.otherDocumentNumber) === candOther) return true;
    if (candMobile && candMobile.length >= 8 && normalizePhone(p.mobile) === candMobile) {
      if ((candEn && (p.englishName || '').toLowerCase() === candEn) || (candZh && p.chineseName === candZh)) {
        return true;
      }
    }
    if (candidate.dateOfBirth && p.dateOfBirth === candidate.dateOfBirth) {
      if ((candEn && (p.englishName || '').toLowerCase() === candEn) || (candZh && p.chineseName === candZh)) {
        return true;
      }
    }
    return false;
  });
}

// 12.2 Time-slot generation & 0 MIN configurable default duration handling
export function parseTimeToMinutes(hhmm) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!match) throw new Error(`Invalid time string: ${hhmm}`);
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 24 || m < 0 || m >= 60 || (h === 24 && m > 0)) {
    throw new Error(`Out-of-range time: ${hhmm}`);
  }
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function resolveDurationMinutes(rawDuration, clinicDefaultSlotMinutes = 15) {
  const n = Number(rawDuration);
  if (!Number.isFinite(n) || n < 0) throw new Error('Invalid appointment duration');
  // Section 12.2: '0 MIN' preset resolves to clinic's configurable default slot duration
  return n === 0 ? clinicDefaultSlotMinutes : n;
}

export function generateTimeSlots(openingMinutes, closingMinutes, intervalMinutes, durationMinutes) {
  if (intervalMinutes <= 0 || durationMinutes <= 0 || openingMinutes >= closingMinutes) {
    throw new Error('Invalid schedule configuration');
  }
  const slots = [];
  for (let time = openingMinutes; time + durationMinutes <= closingMinutes; time += intervalMinutes) {
    slots.push(formatMinutesToTime(time));
  }
  return slots;
}

// 12.3 Appointment conflict detection
export function appointmentsOverlap(existingStart, existingEnd, newStart, newEnd) {
  const eStart = existingStart instanceof Date ? existingStart.getTime() : new Date(existingStart).getTime();
  const eEnd = existingEnd instanceof Date ? existingEnd.getTime() : new Date(existingEnd).getTime();
  const nStart = newStart instanceof Date ? newStart.getTime() : new Date(newStart).getTime();
  const nEnd = newEnd instanceof Date ? newEnd.getTime() : new Date(newEnd).getTime();
  if (!(nEnd > nStart) || !(eEnd > eStart)) {
    throw new Error('Invalid appointment time interval');
  }
  return eStart < nEnd && eEnd > nStart;
}

// 13.1 & 13.4 Queue state machine and completion rule
export const VALID_QUEUE_TRANSITIONS = Object.freeze({
  WAITING: ['CALLING', 'IN_CONSULTATION', 'POST_CONSULTATION', 'CANCELLED'],
  CALLING: ['WAITING', 'IN_CONSULTATION', 'CANCELLED'],
  IN_CONSULTATION: ['POST_CONSULTATION'],
  POST_CONSULTATION: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: []
});

export function canTransitionQueueStatus(fromStatus, toStatus) {
  return (VALID_QUEUE_TRANSITIONS[fromStatus] || []).includes(toStatus);
}

export function canCompleteQueue(entry) {
  if (!entry || entry.status !== 'POST_CONSULTATION') return false;
  const tasks = [entry.billingStatus, entry.dispensingStatus, entry.laboratoryStatus];
  return tasks.every((task) => task === 'COMPLETED' || task === 'NOT_REQUIRED');
}

export function getClinicBusinessDate(date = new Date(), timeZone = 'Asia/Hong_Kong') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${d}`;
}

// 17.3 FEFO (First Expiry, First Out) batch allocation
export function allocateFEFO(batches, requiredQuantity, referenceDateStr = getClinicBusinessDate()) {
  if (!Number.isSafeInteger(requiredQuantity) || requiredQuantity <= 0) {
    throw new Error('Invalid quantity');
  }

  const eligible = batches.filter((b) => {
    if (!b || b.available <= 0 || b.quarantined) return false;
    if (b.expiryDate && b.expiryDate < referenceDateStr) return false;
    return true;
  });

  const sorted = [...eligible].sort((a, b) => {
    const expA = a.expiryDate || '9999-12-31';
    const expB = b.expiryDate || '9999-12-31';
    return (
      expA.localeCompare(expB) ||
      String(a.receivedAt || '').localeCompare(String(b.receivedAt || '')) ||
      String(a.id).localeCompare(String(b.id))
    );
  });

  let remaining = requiredQuantity;
  const allocations = [];

  for (const batch of sorted) {
    if (remaining === 0) break;
    const quantity = Math.min(remaining, batch.available);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate || null,
      unitCostCents: BigInt(batch.unitCostCents ?? 0),
      quantity
    });
    remaining -= quantity;
  }

  if (remaining > 0) {
    const err = new Error('INSUFFICIENT_STOCK');
    err.code = 'INSUFFICIENT_STOCK';
    throw err;
  }

  return allocations;
}

// 17.4 Low-stock status & 17.5 Weighted-average valuation
export function getStockStatus(available, reorderLevel) {
  if (available < 0) return 'RECONCILIATION_REQUIRED';
  if (available === 0) return 'OUT_OF_STOCK';
  if (available <= reorderLevel) return 'LOW_STOCK';
  return 'NORMAL';
}

export function calculateWeightedAverageCostCents(currentQty, currentAvgCostCents, incomingQty, incomingUnitCostCents) {
  const curQ = BigInt(Math.max(0, Number(currentQty)));
  const curC = BigInt(currentAvgCostCents);
  const inQ = BigInt(incomingQty);
  const inC = BigInt(incomingUnitCostCents);
  if (inQ <= 0n || inC < 0n) throw new Error('Invalid incoming stock cost parameters');
  const totalQ = curQ + inQ;
  if (totalQ === 0n) return inC;
  return (curQ * curC + inQ * inC) / totalQ;
}

// 18.2 & 18.3 Invoice monetary calculation (exact integer cents)
export function calculateInvoice(items, discountCents = 0n, paidCents = 0n, creditCents = 0n) {
  let subtotalCents = 0n;
  const dCents = BigInt(discountCents);
  const pCents = BigInt(paidCents);
  const cCents = BigInt(creditCents);

  for (const item of items) {
    const qty = BigInt(item.quantity);
    const unit = BigInt(item.unitPriceCents);
    if (qty <= 0n || unit < 0n) {
      throw new Error('Invalid invoice item');
    }
    subtotalCents += qty * unit;
  }

  if (dCents < 0n || dCents > subtotalCents) {
    throw new Error('Invalid discount');
  }

  const totalCents = subtotalCents - dCents;
  if (cCents < 0n || cCents > totalCents) {
    throw new Error('Invalid credit note total');
  }
  const netPayableCents = totalCents - cCents;

  if (pCents < 0n || pCents > netPayableCents) {
    throw new Error('Invalid payment');
  }

  return {
    subtotalCents,
    discountCents: dCents,
    creditCents: cCents,
    totalCents,
    paidCents: pCents,
    outstandingCents: netPayableCents - pCents
  };
}

export function deriveInvoiceStatus(currentStatus, totalCents, creditCents, paidCents) {
  if (currentStatus === 'VOIDED' || currentStatus === 'REFUNDED' || currentStatus === 'DRAFT') {
    return currentStatus;
  }
  const net = BigInt(totalCents) - BigInt(creditCents || 0n);
  const paid = BigInt(paidCents || 0n);
  if (net <= 0n || paid >= net) return 'PAID';
  if (paid > 0n) return 'PARTIALLY_PAID';
  return 'ISSUED';
}

// 19.2 - 19.4 Complete 25-Report Catalog & Exact CSX Tab Availability Matrix
export const REPORT_CATALOG = Object.freeze([
  { code: 'FIN-001', key: 'revenue-summary', hotkey: 'I', nameZh: '收入', nameZhHans: '收入', nameEn: 'Revenue Summary', scopes: ['CLINIC', 'DOCTOR'], periods: ['MONTHLY', 'CUSTOM'], permission: 'reports.revenue.read' },
  { code: 'FIN-002', key: 'transaction-summary', hotkey: 'T', nameZh: '交易', nameZhHans: '交易', nameEn: 'Transaction Summary', scopes: ['CLINIC', 'DOCTOR'], periods: ['MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-003', key: 'detailed-revenue', hotkey: 'Q', nameZh: '詳細收入', nameZhHans: '详细收入', nameEn: 'Detailed Revenue', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.revenue.read' },
  { code: 'FIN-004', key: 'detailed-transactions', hotkey: 'W', nameZh: '詳細交易', nameZhHans: '详细交易', nameEn: 'Detailed Transactions', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-005', key: 'accounts-receivable', hotkey: 'R', nameZh: '應收賬', nameZhHans: '应收账', nameEn: 'Accounts Receivable', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-006', key: 'outstanding-bills', hotkey: 'Y', nameZh: '欠款帳單', nameZhHans: '欠款账单', nameEn: 'Outstanding Bills', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-007', key: 'expenses', hotkey: 'N', nameZh: '支出', nameZhHans: '支出', nameEn: 'Expenses', scopes: ['CLINIC'], periods: ['MONTHLY', 'CUSTOM'], permission: 'reports.expenses.read' },
  { code: 'INV-001', key: 'dispensed-drugs', hotkey: 'D', nameZh: '開出藥物', nameZhHans: '开出药物', nameEn: 'Dispensed Drugs', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.inventory.read' },
  { code: 'INV-002', key: 'drug-reorder', hotkey: 'R2', displayHotkey: 'R', nameZh: '藥物訂購', nameZhHans: '药物订购', nameEn: 'Drug Reorder List', scopes: ['CLINIC'], periods: ['DAILY'], permission: 'reports.inventory.read' },
  { code: 'INV-003', key: 'expired-drugs', hotkey: 'X', nameZh: '過期藥物', nameZhHans: '过期药物', nameEn: 'Expired Drugs', scopes: ['CLINIC'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.inventory.read' },
  { code: 'INV-004', key: 'dangerous-drugs', hotkey: 'U', nameZh: '危險藥物', nameZhHans: '危险药物', nameEn: 'Dangerous Drugs', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.inventory.read' },
  { code: 'FIN-011', key: 'billing-item-stats', hotkey: 'B', nameZh: '帳單項目統計', nameZhHans: '账单项目统计', nameEn: 'Billing Item Statistics', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'APT-001', key: 'failed-appointments', hotkey: 'A', nameZh: '失敗預約', nameZhHans: '失败预约', nameEn: 'Failed Appointments', scopes: ['CLINIC', 'DOCTOR'], periods: ['MONTHLY', 'CUSTOM'], permission: 'reports.read' },
  { code: 'FIN-008', key: 'discounts', hotkey: 'O', nameZh: '折扣', nameZhHans: '折扣', nameEn: 'Discounts', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-012', key: 'billing-category-stats', hotkey: 'H', nameZh: '帳單項目類別統計', nameZhHans: '账单项目类别统计', nameEn: 'Billing Category Statistics', scopes: ['CLINIC', 'DOCTOR'], periods: ['MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-009', key: 'voided-bills', hotkey: 'V', nameZh: '取消帳單', nameZhHans: '取消账单', nameEn: 'Voided Bills', scopes: ['CLINIC', 'DOCTOR'], periods: ['MONTHLY', 'CUSTOM'], permission: 'reports.financial.read' },
  { code: 'FIN-010', key: 'alipay-settlement', hotkey: 'ALIPAY', displayHotkey: 'Alipay', nameZh: 'Alipay', nameZhHans: 'Alipay', nameEn: 'Alipay Settlement', scopes: ['CLINIC'], periods: ['DAILY'], permission: 'reports.financial.read' },
  { code: 'CLN-001', key: 'laboratory-orders', hotkey: 'L', nameZh: '化驗', nameZhHans: '化验', nameEn: 'Laboratory Orders', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.read' },
  { code: 'CLN-002', key: 'diagnosis-statistics', hotkey: 'G', nameZh: '病因統計', nameZhHans: '病因统计', nameEn: 'Diagnosis Statistics', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.clinical.read' },
  { code: 'INV-005', key: 'drug-consumption', hotkey: 'C', nameZh: '藥物消耗', nameZhHans: '药物消耗', nameEn: 'Drug Consumption', scopes: ['CLINIC', 'DOCTOR'], periods: ['DAILY', 'MONTHLY', 'CUSTOM'], permission: 'reports.inventory.read' },
  { code: 'MGT-001', key: 'clinic-income', hotkey: 'C', nameZh: '診所收入', nameZhHans: '诊所收入', nameEn: 'Clinic Income', scopes: ['MANAGEMENT'], periods: ['CUSTOM'], permission: 'reports.management.read' },
  { code: 'MGT-002', key: 'doctor-income', hotkey: 'D', nameZh: '醫生收入', nameZhHans: '医生收入', nameEn: 'Doctor Income', scopes: ['MANAGEMENT'], periods: ['CUSTOM'], permission: 'reports.management.read' },
  { code: 'MGT-003', key: 'income-summary', hotkey: 'S', nameZh: '收入摘要', nameZhHans: '收入摘要', nameEn: 'Income Summary', scopes: ['MANAGEMENT'], periods: ['CUSTOM'], permission: 'reports.management.read' },
  { code: 'AUD-001', key: 'audit-trail', hotkey: 'V', nameZh: '審查記錄報告', nameZhHans: '审查记录报告', nameEn: 'Audit Trail', scopes: ['AUDIT'], periods: ['CUSTOM'], permission: 'reports.audit.read' },
  { code: 'POS-001', key: 'pos-reconciliation', hotkey: 'POS', nameZh: 'POS機報告', nameZhHans: 'POS机报告', nameEn: 'POS Reconciliation', scopes: ['POS'], periods: ['CUSTOM'], permission: 'reports.pos.read' }
]);

export function getAvailableReports(scope, period, permissions) {
  const permSet = permissions instanceof Set ? permissions : new Set(permissions || []);
  return REPORT_CATALOG.filter(
    (report) =>
      report.scopes.includes(scope) &&
      report.periods.includes(period) &&
      (permSet.has(report.permission) || permSet.has('reports.read'))
  );
}

// 29.2 Settings inheritance with mandatory security floor (audit logging cannot be disabled)
export const DEFAULT_SYSTEM_SETTINGS = Object.freeze({
  autoGeneratePatientCode: true,
  allowPatientDictionaryCreation: true,
  allowMedicalDictionaryCreation: true,
  enableAdultHealthData: true,
  enableAuditLogging: true,
  zeroArMode: false,
  enableHKCTTDiagnosis: true,
  enableHKCTTProcedure: true,
  enableHKCTTVaccine: true,
  medicalRecordEditPolicy: 'AUTHORIZED_AMENDMENT', // LOCKED | WITHIN_24_HOURS | AUTHORIZED_AMENDMENT
  defaultGender: 'FEMALE',
  queueRefreshSeconds: 30,
  appointmentNoteColor: '#087e91',
  enableSingleKeyShortcuts: true,
  showOptionalProcurementPanel: false
});

export function resolveSettings(defaults = DEFAULT_SYSTEM_SETTINGS, organization = {}, clinic = {}, doctor = {}, user = {}) {
  const merged = {
    ...defaults,
    ...organization,
    ...clinic,
    ...doctor,
    ...user
  };
  // Mandatory security floor (Section 29.1): clinical & security audit logging cannot be turned off
  merged.enableAuditLogging = true;
  return merged;
}

// 30.3 Safe HTML placeholder template renderer
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ALLOWED_TEMPLATE_PATHS = new Set([
  'clinic.code', 'clinic.nameEn', 'clinic.nameZh', 'clinic.address', 'clinic.phone', 'clinic.fax',
  'patient.displayName', 'patient.englishName', 'patient.chineseName', 'patient.code', 'patient.gender', 'patient.dob', 'patient.address',
  'doctor.displayName', 'doctor.nameEn', 'doctor.nameZh', 'doctor.qualification', 'doctor.printTitle',
  'document.title', 'document.date', 'document.content', 'document.diagnosis', 'document.restDays'
]);

export function renderDocumentTemplate(templateHtml, context) {
  return String(templateHtml ?? '').replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (_, key) => {
    if (!ALLOWED_TEMPLATE_PATHS.has(key)) return '';
    const [ns, prop] = key.split('.');
    const val = context?.[ns]?.[prop] ?? '';
    return escapeHtml(val);
  });
}
