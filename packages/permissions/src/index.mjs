// Section 20: User Roles and Permission Algorithms (RBAC + Data Scope)

export const PERMISSION_TREE = Object.freeze([
  {
    node: '病人資料',
    labelEn: 'Patients',
    permissions: ['patients.read', 'patients.create', 'patients.update', 'patients.delete', 'patients.export']
  },
  {
    node: '預約／輪候',
    labelEn: 'Appointments & Queue',
    permissions: [
      'appointments.read', 'appointments.create', 'appointments.update', 'appointments.cancel',
      'queue.read', 'queue.checkin', 'queue.update', 'queue.complete', 'laboratory.read', 'laboratory.manage'
    ]
  },
  {
    node: '診症',
    labelEn: 'Consultation & EMR',
    permissions: [
      'consultations.read', 'consultations.create', 'consultations.finalize', 'consultations.amend',
      'prescriptions.read', 'prescriptions.create', 'documents.create', 'healthdata.manage'
    ]
  },
  {
    node: '帳單',
    labelEn: 'Billing',
    permissions: ['billing.read', 'billing.create', 'billing.payment', 'billing.refund', 'billing.void']
  },
  {
    node: '藥庫資料',
    labelEn: 'Pharmacy',
    permissions: ['pharmacy.read', 'pharmacy.manage', 'pharmacy.stock_in', 'pharmacy.stock_out', 'pharmacy.adjust', 'dispensing.process']
  },
  {
    node: '倉庫資料',
    labelEn: 'Warehouse',
    permissions: ['warehouse.read', 'warehouse.manage', 'warehouse.stock_in', 'warehouse.stock_out', 'warehouse.adjust']
  },
  {
    node: '支出資料',
    labelEn: 'Expenses & Payables',
    permissions: ['expenses.read', 'expenses.manage', 'payables.read', 'payables.manage']
  },
  {
    node: '報告',
    labelEn: 'Reports & Audit',
    permissions: [
      'reports.read', 'reports.revenue.read', 'reports.financial.read', 'reports.inventory.read',
      'reports.expenses.read', 'reports.clinical.read', 'reports.management.read', 'reports.audit.read',
      'reports.pos.read', 'reports.export'
    ]
  },
  {
    node: '管理設定',
    labelEn: 'Administration',
    permissions: [
      'settings.read', 'settings.clinics.manage', 'settings.doctors.manage',
      'settings.catalogs.manage', 'settings.templates.manage', 'settings.program.manage'
    ]
  },
  {
    node: '用戶設定',
    labelEn: 'User & Role Management',
    permissions: ['settings.users.manage', 'settings.roles.manage']
  }
]);

export const ALL_PERMISSIONS = Object.freeze(
  PERMISSION_TREE.flatMap((group) => group.permissions)
);

// Proposed initial role templates (Section 20.1 & CSX Section 3.8.4)
// Note: Admin manages system/users/schedules/queue without automatic clinical note access.
export const ROLE_TEMPLATES = Object.freeze({
  Admin: [
    'patients.read', 'patients.create', 'patients.update', 'patients.export',
    'appointments.read', 'appointments.create', 'appointments.update', 'appointments.cancel',
    'queue.read', 'queue.checkin', 'queue.update', 'queue.complete', 'laboratory.read', 'laboratory.manage',
    'billing.read', 'billing.create', 'billing.payment', 'billing.refund', 'billing.void',
    'pharmacy.read', 'pharmacy.manage', 'pharmacy.stock_in', 'pharmacy.stock_out', 'pharmacy.adjust',
    'warehouse.read', 'warehouse.manage', 'warehouse.stock_in', 'warehouse.stock_out', 'warehouse.adjust',
    'expenses.read', 'expenses.manage', 'payables.read', 'payables.manage',
    'reports.read', 'reports.revenue.read', 'reports.financial.read', 'reports.inventory.read',
    'reports.expenses.read', 'reports.management.read', 'reports.audit.read', 'reports.pos.read', 'reports.export',
    'settings.read', 'settings.clinics.manage', 'settings.doctors.manage',
    'settings.catalogs.manage', 'settings.templates.manage', 'settings.program.manage',
    'settings.users.manage', 'settings.roles.manage'
  ],
  Psychiatrist: [
    'patients.read', 'patients.create', 'patients.update',
    'appointments.read', 'appointments.create', 'appointments.update', 'appointments.cancel',
    'queue.read', 'queue.checkin', 'queue.update', 'queue.complete', 'laboratory.read', 'laboratory.manage',
    'consultations.read', 'consultations.create', 'consultations.finalize', 'consultations.amend',
    'prescriptions.read', 'prescriptions.create', 'documents.create', 'healthdata.manage',
    'pharmacy.read', 'dispensing.process',
    'billing.read', 'billing.create',
    'reports.read', 'reports.revenue.read', 'reports.clinical.read', 'reports.inventory.read',
    'settings.read', 'settings.templates.manage'
  ],
  Therapist: [
    'patients.read', 'patients.create', 'patients.update',
    'appointments.read', 'appointments.create', 'appointments.update',
    'queue.read', 'queue.checkin', 'queue.update', 'queue.complete',
    'consultations.read', 'consultations.create', 'consultations.finalize', 'consultations.amend',
    'documents.create', 'healthdata.manage',
    'billing.read', 'billing.create',
    'reports.read', 'reports.clinical.read'
  ],
  Receptionist: [
    'patients.read', 'patients.create', 'patients.update',
    'appointments.read', 'appointments.create', 'appointments.update', 'appointments.cancel',
    'queue.read', 'queue.checkin', 'queue.update', 'queue.complete', 'laboratory.read', 'laboratory.manage',
    'healthdata.manage',
    'billing.read', 'billing.create', 'billing.payment',
    'reports.read', 'reports.pos.read'
  ],
  Pharmacist: [
    'patients.read',
    'queue.read', 'queue.update',
    'prescriptions.read', 'dispensing.process',
    'pharmacy.read', 'pharmacy.manage', 'pharmacy.stock_in', 'pharmacy.stock_out', 'pharmacy.adjust',
    'warehouse.read', 'warehouse.stock_in', 'warehouse.stock_out',
    'billing.read', 'billing.create',
    'reports.read', 'reports.inventory.read'
  ],
  Accountant: [
    'patients.read',
    'billing.read', 'billing.create', 'billing.payment', 'billing.refund', 'billing.void',
    'expenses.read', 'expenses.manage', 'payables.read', 'payables.manage',
    'reports.read', 'reports.revenue.read', 'reports.financial.read', 'reports.expenses.read',
    'reports.management.read', 'reports.pos.read', 'reports.export'
  ]
});

export function canAccess(user, permission, resource) {
  if (!user || !user.active) return false;
  if (!resource || user.organizationId !== resource.organizationId) return false;

  const perms = user.permissions instanceof Set ? user.permissions : new Set(user.permissions || []);
  if (!perms.has(permission)) return false;

  if (resource.isExport && !perms.has('reports.export') && !perms.has('patients.export')) {
    return false;
  }

  const clinicIds = user.clinicIds instanceof Set ? user.clinicIds : new Set(user.clinicIds || []);
  if (resource.clinicId && !clinicIds.has(resource.clinicId)) {
    return false;
  }

  const doctorIds = user.doctorIds instanceof Set ? user.doctorIds : new Set(user.doctorIds || []);
  if (resource.doctorId && doctorIds.size > 0 && !doctorIds.has('ALL') && !doctorIds.has(resource.doctorId)) {
    return false;
  }

  if (user.restrictPatientData && (resource.category === 'PATIENT' || resource.category === 'MEDICAL')) {
    return false;
  }

  if (user.restrictMedicalRecords && resource.category === 'MEDICAL') {
    return false;
  }

  return true;
}

export function sanitizePatientForUser(user, patient, includeIdentifiers = false) {
  const base = {
    id: patient.id,
    patientCode: patient.patientCode,
    englishName: patient.englishName || '',
    chineseName: patient.chineseName || '',
    salutation: patient.salutation || '',
    gender: patient.gender || 'UNKNOWN',
    dateOfBirth: patient.dateOfBirth || null,
    mobileAreaCode: patient.mobileAreaCode || '+852',
    mobile: patient.mobile || '',
    telephoneAreaCode: patient.telephoneAreaCode || '+852',
    telephone: patient.telephone || '',
    email: patient.email || '',
    occupation: patient.occupation || '',
    category: patient.category || '',
    bloodType: patient.bloodType || '',
    primaryDoctorId: patient.primaryDoctorId || null,
    referrerCategory: patient.referrerCategory || '',
    referrerName: patient.referrerName || '',
    remarks: patient.remarks || '',
    ehrssId: patient.ehrssId || '',
    clinicIds: patient.clinicIds || [],
    addresses: patient.addresses || [],
    emergencyContacts: patient.emergencyContacts || [],
    relationships: patient.relationships || [],
    insurances: patient.insurances || [],
    marketingConsent: Boolean(patient.marketingConsent),
    active: patient.active !== false,
    version: patient.version || 1,
    createdAt: patient.createdAt,
    updatedAt: patient.updatedAt
  };

  if (!user.restrictMedicalRecords) {
    base.familyHistory = patient.familyHistory || '';
    base.allergies = patient.allergies || [];
  } else {
    base.familyHistory = '[Restricted]';
    base.allergies = [];
  }

  if (includeIdentifiers) {
    base.documentType = patient.documentType || 'HKID';
    base.documentNumber = user.roles?.includes('Accountant')
      ? (patient.documentNumberMasked || '')
      : (patient.documentNumber || patient.documentNumberMasked || '');
    base.otherDocumentNumber = user.roles?.includes('Accountant')
      ? ''
      : (patient.otherDocumentNumber || '');
  } else {
    base.documentType = patient.documentType || 'HKID';
    base.documentNumberMasked = patient.documentNumberMasked || '';
  }

  return base;
}
