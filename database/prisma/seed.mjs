import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hashPassword,
  encryptSensitiveField,
  maskDocumentId,
  sha256Hex
} from '../../apps/api/src/common/crypto.mjs';
import { ROLE_TEMPLATES, ALL_PERMISSIONS } from '../../packages/permissions/src/index.mjs';
import { appendTamperEvidentAuditEvent, createSignedAuditBatchManifest } from '../../packages/audit/src/index.mjs';
import { FINANCIAL_ACCOUNTS, createBalancedJournalEntry } from '../../packages/algorithms/src/financial-ledger.mjs';
import { rebuildIncrementalReportProjections } from '../../packages/algorithms/src/reporting-projections.mjs';
import {
  DEFAULT_SYSTEM_SETTINGS,
  formatPatientCode,
  getClinicBusinessDate,
  normalizeDocumentId
} from '../../packages/utilities/src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createInitialSeedState(referenceDate = getClinicBusinessDate()) {
  const orgId = '00000000-0000-4000-8000-000000000001';
  const nowIso = new Date().toISOString();

  // Clinics configured in attachment: PH303A (default), TOP2001, TST
  const clinics = [
    {
      id: '10000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      code: 'PH303A',
      clinicType: 'WESTERN',
      nameEn: 'CN Solutions Clinic (PH303A)',
      nameZh: 'CN Solutions 專科中心 (PH303A)',
      qualification: 'Specialist Outpatient Clinic',
      address: 'Room 303A, 3/F, Medical Tower, Hong Kong',
      phone: '+852-21873001',
      fax: '+852-21873002',
      openTime: '09:00',
      closeTime: '21:00',
      timezone: 'Asia/Hong_Kong',
      slotMinutes: 15,
      healsClinicId: 'HEALS-PH303A',
      blockchainId: 'CNS-BC-PH303A',
      qrCode: 'cns://clinic/PH303A',
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso
    },
    {
      id: '10000000-0000-4000-8000-000000000002',
      organizationId: orgId,
      code: 'TOP2001',
      clinicType: 'WESTERN',
      nameEn: 'CN Solutions Clinic (TOP2001)',
      nameZh: 'CN Solutions 醫療中心 (TOP2001)',
      qualification: 'Specialist Medical Centre',
      address: 'Suite 2001, 20/F, Tower One, Kowloon, Hong Kong',
      phone: '+852-21873011',
      fax: '+852-21873012',
      openTime: '09:00',
      closeTime: '21:00',
      timezone: 'Asia/Hong_Kong',
      slotMinutes: 15,
      healsClinicId: 'HEALS-TOP2001',
      blockchainId: 'CNS-BC-TOP2001',
      qrCode: 'cns://clinic/TOP2001',
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso
    },
    {
      id: '10000000-0000-4000-8000-000000000003',
      organizationId: orgId,
      code: 'TST',
      clinicType: 'WESTERN',
      nameEn: 'CN Solutions Clinic (TST)',
      nameZh: 'CN Solutions 尖沙咀診所 (TST)',
      qualification: 'General & Specialist Practice',
      address: 'Tsim Sha Tsui Medical Plaza, Kowloon, Hong Kong',
      phone: '+852-21873021',
      fax: '+852-21873022',
      openTime: '09:00',
      closeTime: '21:00',
      timezone: 'Asia/Hong_Kong',
      slotMinutes: 15,
      healsClinicId: 'HEALS-TST',
      blockchainId: 'CNS-BC-TST',
      qrCode: 'cns://clinic/TST',
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso
    }
  ];

  const allClinicIds = clinics.map((c) => c.id);

  // Active practitioners configured in attachment
  const doctors = [
    {
      id: '20000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      code: 'DR_CHEUNG',
      nameEn: 'DR CHEUNG',
      nameZh: '張醫生',
      specialtyEn: 'Psychiatry',
      specialtyZh: '精神科專科',
      phone: '+852-21873001',
      email: 'drcheung@cnsolutions.local',
      healsDoctorId: 'HD-001',
      printTitle: 'Doctor',
      signatureDataUrl: '',
      clinicIds: allClinicIds,
      active: true
    },
    {
      id: '20000000-0000-4000-8000-000000000002',
      organizationId: orgId,
      code: 'DR_ELKI_CHEUNG_HK',
      nameEn: 'DR ELKI CHEUNG HK',
      nameZh: '張曉琪醫生',
      specialtyEn: 'General Practice',
      specialtyZh: '全科醫學',
      phone: '+852-21873003',
      email: 'elki.cheung@cnsolutions.local',
      healsDoctorId: 'HD-002',
      printTitle: 'Doctor',
      signatureDataUrl: '',
      clinicIds: allClinicIds,
      active: true
    },
    {
      id: '20000000-0000-4000-8000-000000000003',
      organizationId: orgId,
      code: 'DR_LUK_JS',
      nameEn: 'DR LUK JS',
      nameZh: '陸醫生',
      specialtyEn: 'Clinical Psychology / Therapy',
      specialtyZh: '臨床心理及輔導',
      phone: '+852-21873004',
      email: 'luk.js@cnsolutions.local',
      healsDoctorId: 'HD-003',
      printTitle: 'Doctor',
      signatureDataUrl: '',
      clinicIds: [clinics[0].id, clinics[2].id],
      active: true
    },
    {
      id: '20000000-0000-4000-8000-000000000004',
      organizationId: orgId,
      code: 'DR_TSANG_YYC',
      nameEn: 'DR TSANG YYC',
      nameZh: '曾醫生',
      specialtyEn: 'Psychiatry',
      specialtyZh: '精神科專科',
      phone: '+852-21873005',
      email: 'tsang.yyc@cnsolutions.local',
      healsDoctorId: 'HD-004',
      printTitle: 'Doctor',
      signatureDataUrl: '',
      clinicIds: [clinics[0].id, clinics[1].id],
      active: true
    },
    {
      id: '20000000-0000-4000-8000-000000000005',
      organizationId: orgId,
      code: 'DR_WU_TTT',
      nameEn: 'DR WU TTT',
      nameZh: '胡醫生',
      specialtyEn: 'Family Medicine',
      specialtyZh: '家庭醫學',
      phone: '+852-21873006',
      email: 'wu.ttt@cnsolutions.local',
      healsDoctorId: 'HD-005',
      printTitle: 'Doctor',
      signatureDataUrl: '',
      clinicIds: allClinicIds,
      active: true
    },
    {
      id: '20000000-0000-4000-8000-000000000006',
      organizationId: orgId,
      code: 'DR_YU_YW',
      nameEn: 'DR YU YW',
      nameZh: '余醫生',
      specialtyEn: 'Internal Medicine',
      specialtyZh: '內科',
      phone: '+852-21873007',
      email: 'yu.yw@cnsolutions.local',
      healsDoctorId: 'HD-006',
      printTitle: 'Doctor',
      signatureDataUrl: '',
      clinicIds: [clinics[1].id, clinics[2].id],
      active: true
    }
  ];

  const allDoctorIds = doctors.map((d) => d.id);

  // Roles
  const roles = Object.entries(ROLE_TEMPLATES).map(([name, permissions], idx) => ({
    id: `30000000-0000-4000-8000-00000000000${idx + 1}`,
    organizationId: orgId,
    name,
    permissions: [...permissions],
    createdAt: nowIso
  }));

  const defaultPassHash = hashPassword('CnsDemo!2026');
  const totpDemoSecret = 'JBSWY3DPEHPK3PXP';

  const users = [
    {
      id: '40000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      username: 'drcheung',
      displayName: 'DR CHEUNG',
      passwordHash: defaultPassHash,
      roles: ['Psychiatrist'],
      linkedDoctorId: doctors[0].id,
      clinicIds: allClinicIds,
      doctorIds: allDoctorIds,
      restrictPatientData: false,
      restrictMedicalRecords: false,
      mfaEnabled: false,
      totpEnabled: false,
      otpPhones: ['+852-91000001'],
      totpSecret: '',
      active: true
    },
    {
      id: '40000000-0000-4000-8000-000000000002',
      organizationId: orgId,
      username: 'admin',
      displayName: 'System Administrator',
      passwordHash: defaultPassHash,
      roles: ['Admin'],
      linkedDoctorId: null,
      clinicIds: allClinicIds,
      doctorIds: allDoctorIds,
      restrictPatientData: false,
      restrictMedicalRecords: true, // Section 20.1: Admin does not get automatic clinical note access
      mfaEnabled: false,
      totpEnabled: false,
      otpPhones: ['+852-91000002'],
      totpSecret: '',
      active: true
    },
    {
      id: '40000000-0000-4000-8000-000000000003',
      organizationId: orgId,
      username: 'reception',
      displayName: 'Front Desk Receptionist',
      passwordHash: defaultPassHash,
      roles: ['Receptionist'],
      linkedDoctorId: null,
      clinicIds: allClinicIds,
      doctorIds: allDoctorIds,
      restrictPatientData: false,
      restrictMedicalRecords: true,
      mfaEnabled: false,
      totpEnabled: false,
      otpPhones: ['+852-91000003'],
      totpSecret: '',
      active: true
    },
    {
      id: '40000000-0000-4000-8000-000000000004',
      organizationId: orgId,
      username: 'pharmacist',
      displayName: 'Senior Pharmacist',
      passwordHash: defaultPassHash,
      roles: ['Pharmacist'],
      linkedDoctorId: null,
      clinicIds: allClinicIds,
      doctorIds: allDoctorIds,
      restrictPatientData: false,
      restrictMedicalRecords: true,
      mfaEnabled: false,
      totpEnabled: false,
      otpPhones: ['+852-91000004'],
      totpSecret: '',
      active: true
    },
    {
      id: '40000000-0000-4000-8000-000000000005',
      organizationId: orgId,
      username: 'accountant',
      displayName: 'Clinic Accountant',
      passwordHash: defaultPassHash,
      roles: ['Accountant'],
      linkedDoctorId: null,
      clinicIds: allClinicIds,
      doctorIds: allDoctorIds,
      restrictPatientData: false,
      restrictMedicalRecords: true,
      mfaEnabled: false,
      totpEnabled: false,
      otpPhones: ['+852-91000005'],
      totpSecret: '',
      active: true
    },
    {
      id: '40000000-0000-4000-8000-000000000006',
      organizationId: orgId,
      username: 'mfauser',
      displayName: 'MFA Protected Clinician',
      passwordHash: defaultPassHash,
      roles: ['Psychiatrist'],
      linkedDoctorId: doctors[3].id,
      clinicIds: [clinics[0].id, clinics[1].id],
      doctorIds: [doctors[3].id],
      restrictPatientData: false,
      restrictMedicalRecords: false,
      mfaEnabled: true,
      totpEnabled: true,
      otpPhones: ['+852-91000099'],
      totpSecret: totpDemoSecret,
      active: true
    }
  ];

  // Synthetic Patients (Section 33.1: Synthetic patient records only)
  const rawPatients = [
    {
      id: '50000000-0000-4000-8000-000000000001',
      seq: 1,
      englishName: 'CHAN TAI MAN',
      chineseName: '陳大文',
      salutation: 'Mr',
      gender: 'MALE',
      dateOfBirth: '1985-04-12',
      docType: 'HKID',
      docNo: 'A123456(7)',
      otherDocNo: '',
      mobile: '91234567',
      telephone: '23456789',
      email: 'chan.taiman.synthetic@example.test',
      occupation: 'Engineer',
      category: 'Private',
      bloodType: 'O+',
      primaryDoctorId: doctors[0].id,
      referrerCategory: 'Doctor',
      referrerName: 'Dr Wong Clinic',
      familyHistory: 'Hypertension (father)',
      remarks: 'Prefers evening appointments',
      ehrssId: 'EHR-88001234',
      clinicIds: [clinics[0].id, clinics[2].id],
      addresses: [
        { addressType: 'RESIDENTIAL', district: 'Wan Chai', region: 'Hong Kong Island', fullAddress: 'Flat 12B, Synthetic Court, Wan Chai' },
        { addressType: 'OFFICE', district: 'Central', region: 'Hong Kong Island', fullAddress: '18/F, Demo Plaza, Central' }
      ],
      emergencyContacts: [{ name: 'CHAN MEI LING', mobile: '92345678', relationship: 'Spouse', remarks: '' }],
      relationships: [{ relatedPatientId: '50000000-0000-4000-8000-000000000002', relatedName: 'CHAN MEI LING', relationship: 'Spouse' }],
      insurances: [{ id: 'ins-1', insurerName: 'Bupa HK (Synthetic)', policyNumber: 'POL-900112', memberNumber: 'MBR-001', remarks: 'Outpatient 80%', isDefault: true, active: true }],
      allergies: [{ allergen: 'Penicillin', severity: 'MODERATE', reaction: 'Skin rash' }],
      marketingConsent: true
    },
    {
      id: '50000000-0000-4000-8000-000000000002',
      seq: 2,
      englishName: 'CHAN MEI LING',
      chineseName: '陳美玲',
      salutation: 'Mrs',
      gender: 'FEMALE',
      dateOfBirth: '1988-09-23',
      docType: 'HKID',
      docNo: 'B234567(8)',
      otherDocNo: 'P9988776',
      mobile: '92345678',
      telephone: '23456789',
      email: 'chan.meiling.synthetic@example.test',
      occupation: 'Designer',
      category: 'Insurance',
      bloodType: 'A+',
      primaryDoctorId: doctors[1].id,
      referrerCategory: 'Patient',
      referrerName: 'CHAN TAI MAN',
      familyHistory: 'Nil significant',
      remarks: 'eHRSS enrolled',
      ehrssId: 'EHR-88001235',
      clinicIds: [clinics[0].id],
      addresses: [
        { addressType: 'RESIDENTIAL', district: 'Wan Chai', region: 'Hong Kong Island', fullAddress: 'Flat 12B, Synthetic Court, Wan Chai' }
      ],
      emergencyContacts: [{ name: 'CHAN TAI MAN', mobile: '91234567', relationship: 'Spouse', remarks: '' }],
      relationships: [{ relatedPatientId: '50000000-0000-4000-8000-000000000001', relatedName: 'CHAN TAI MAN', relationship: 'Spouse' }],
      insurances: [{ id: 'ins-2', insurerName: 'AIA HK (Synthetic)', policyNumber: 'AIA-772211', memberNumber: 'MBR-209', remarks: 'Direct billing', isDefault: true, active: true }],
      allergies: [],
      marketingConsent: false
    },
    {
      id: '50000000-0000-4000-8000-000000000003',
      seq: 3,
      englishName: 'LEE KA HO',
      chineseName: '李家豪',
      salutation: 'Mr',
      gender: 'MALE',
      dateOfBirth: '1976-01-19',
      docType: 'HKID',
      docNo: 'C345678(9)',
      otherDocNo: '',
      mobile: '93456789',
      telephone: '',
      email: 'lee.kaho.synthetic@example.test',
      occupation: 'Accountant',
      category: 'Private',
      bloodType: 'B+',
      primaryDoctorId: doctors[0].id,
      referrerCategory: 'Self',
      referrerName: '',
      familyHistory: 'Type 2 DM',
      remarks: 'Follow-up sleep & mood review',
      ehrssId: 'EHR-88001236',
      clinicIds: [clinics[0].id, clinics[1].id],
      addresses: [
        { addressType: 'RESIDENTIAL', district: 'Mong Kok', region: 'Kowloon', fullAddress: '9/F, Test Mansion, Mong Kok' }
      ],
      emergencyContacts: [{ name: 'LEE SIU FONG', mobile: '98765432', relationship: 'Sister', remarks: '' }],
      relationships: [],
      insurances: [],
      allergies: [{ allergen: 'NSAIDs', severity: 'MILD', reaction: 'Gastric discomfort' }],
      marketingConsent: true
    },
    {
      id: '50000000-0000-4000-8000-000000000004',
      seq: 4,
      englishName: 'WONG WING YEE',
      chineseName: '黃詠儀',
      salutation: 'Ms',
      gender: 'FEMALE',
      dateOfBirth: '1994-11-05',
      docType: 'HKID',
      docNo: 'D456789(0)',
      otherDocNo: '',
      mobile: '94567890',
      telephone: '27778888',
      email: 'wong.wingyee.synthetic@example.test',
      occupation: 'Teacher',
      category: 'Corporate',
      bloodType: 'AB+',
      primaryDoctorId: doctors[2].id,
      referrerCategory: 'Clinic',
      referrerName: 'TST Medical Group',
      familyHistory: 'Nil',
      remarks: '',
      ehrssId: 'EHR-88001237',
      clinicIds: [clinics[2].id, clinics[0].id],
      addresses: [
        { addressType: 'RESIDENTIAL', district: 'Tsim Sha Tsui', region: 'Kowloon', fullAddress: 'Block A, Harbour Synthetic View, TST' }
      ],
      emergencyContacts: [],
      relationships: [],
      insurances: [{ id: 'ins-4', insurerName: 'AXA Corporate (Synthetic)', policyNumber: 'AXA-33019', memberNumber: 'AX-88', remarks: 'Co-pay HK$100', isDefault: true, active: true }],
      allergies: [],
      marketingConsent: true
    }
  ];

  const patients = rawPatients.map((p) => ({
    id: p.id,
    organizationId: orgId,
    patientCode: formatPatientCode(p.seq),
    englishName: p.englishName,
    chineseName: p.chineseName,
    salutation: p.salutation,
    gender: p.gender,
    dateOfBirth: p.dateOfBirth,
    documentType: p.docType,
    documentNumber: p.docNo,
    documentNumberHash: sha256Hex(normalizeDocumentId(p.docNo)),
    documentNumberMasked: maskDocumentId(p.docNo),
    documentNumberEnc: encryptSensitiveField(p.docNo),
    otherDocumentNumber: p.otherDocNo,
    mobileAreaCode: '+852',
    mobile: p.mobile,
    telephoneAreaCode: '+852',
    telephone: p.telephone,
    email: p.email,
    occupation: p.occupation,
    category: p.category,
    bloodType: p.bloodType,
    primaryDoctorId: p.primaryDoctorId,
    referrerCategory: p.referrerCategory,
    referrerName: p.referrerName,
    familyHistory: p.familyHistory,
    remarks: p.remarks,
    ehrssId: p.ehrssId,
    clinicIds: p.clinicIds,
    addresses: p.addresses,
    emergencyContacts: p.emergencyContacts,
    relationships: p.relationships,
    insurances: p.insurances,
    allergies: p.allergies,
    marketingConsent: p.marketingConsent,
    active: true,
    version: 1,
    createdAt: nowIso,
    updatedAt: nowIso
  }));

  // Appointment presets (ROOM 4 0 MIN through ROOM 7 0 MIN per attachment)
  const appointmentNotes = [];
  for (const clinic of clinics) {
    for (const [idx, room] of ['ROOM 4 0 MIN', 'ROOM 5 0 MIN', 'ROOM 6 0 MIN', 'ROOM 7 0 MIN', 'FOLLOW UP 15 MIN', 'INITIAL CONSULT 30 MIN'].entries()) {
      appointmentNotes.push({
        id: `an-${clinic.code}-${idx + 1}`,
        clinicId: clinic.id,
        note: room,
        durationMinutes: room.includes('30') ? 30 : 15,
        colorHex: idx < 4 ? '#087e91' : '#2563eb',
        active: true
      });
    }
  }

  // Public Holidays
  const publicHolidays = clinics.flatMap((c) => [
    { id: `ph-${c.code}-1`, clinicId: c.id, holidayDate: '2026-01-01', year: 2026, note: '元旦 New Year Day' },
    { id: `ph-${c.code}-2`, clinicId: c.id, holidayDate: '2026-12-25', year: 2026, note: '聖誕節 Christmas Day' },
    { id: `ph-${c.code}-3`, clinicId: c.id, holidayDate: '2026-12-26', year: 2026, note: '拆禮物日 Boxing Day' }
  ]);

  // Appointments for referenceDate
  const appointments = [
    {
      id: '60000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[0].id,
      startAt: `${referenceDate}T10:00:00+08:00`,
      endAt: `${referenceDate}T10:30:00+08:00`,
      durationMinutes: 30,
      status: 'CHECKED_IN',
      source: 'APPOINTMENT',
      note: 'ROOM 4 0 MIN',
      secondaryNote: 'Follow-up review',
      voucherNumber: 'VCH-2026-001',
      memo: 'Bring home BP chart',
      createdBy: users[2].id,
      createdAt: nowIso,
      updatedAt: nowIso,
      version: 1
    },
    {
      id: '60000000-0000-4000-8000-000000000002',
      organizationId: orgId,
      clinicId: clinics[0].id,
      doctorId: doctors[1].id,
      patientId: patients[1].id,
      startAt: `${referenceDate}T11:00:00+08:00`,
      endAt: `${referenceDate}T11:15:00+08:00`,
      durationMinutes: 15,
      status: 'CONFIRMED',
      source: 'APPOINTMENT',
      note: 'ROOM 5 0 MIN',
      secondaryNote: '',
      voucherNumber: 'AIA-V-102',
      memo: 'Annual checkup',
      createdBy: users[2].id,
      createdAt: nowIso,
      updatedAt: nowIso,
      version: 1
    },
    {
      id: '60000000-0000-4000-8000-000000000003',
      organizationId: orgId,
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[2].id,
      startAt: `${referenceDate}T14:30:00+08:00`,
      endAt: `${referenceDate}T15:00:00+08:00`,
      durationMinutes: 30,
      status: 'SCHEDULED',
      source: 'PHONE',
      note: 'ROOM 4 0 MIN',
      secondaryNote: 'Medication review',
      voucherNumber: '',
      memo: '',
      createdBy: users[2].id,
      createdAt: nowIso,
      updatedAt: nowIso,
      version: 1
    }
  ];

  // Queue Entries for referenceDate
  const queueEntries = [
    {
      id: '70000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[0].id,
      appointmentId: appointments[0].id,
      businessDate: referenceDate,
      queueNumber: 1,
      source: 'APPOINTMENT',
      note: 'ROOM 4 0 MIN',
      durationMinutes: 30,
      voucherNumber: 'VCH-2026-001',
      memo: 'Checked in at front desk',
      status: 'WAITING',
      billingStatus: 'NOT_REQUIRED',
      dispensingStatus: 'NOT_REQUIRED',
      laboratoryStatus: 'NOT_REQUIRED',
      arrivedAt: `${referenceDate}T09:52:00+08:00`,
      completedAt: null
    }
  ];

  // Inventory Items (Shared Engine: Pharmacy DRUG + Warehouse CONSUMABLE/GENERAL)
  const inventoryItems = [
    {
      id: '80000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      type: 'DRUG',
      code: 'DRG-PRO10',
      name: 'PROPRANOLOL 10MG TAB',
      unit: 'TAB',
      reorderLevel: 50,
      unitCostCents: 120,
      unitSellingCents: 350,
      active: true,
      drugDetails: {
        genericName: 'Propranolol HCl',
        brandName: 'Inderal',
        strength: '10MG',
        dosageForm: 'Tablet',
        dangerousDrug: false,
        requiresExpiryTracking: true
      }
    },
    {
      id: '80000000-0000-4000-8000-000000000002',
      organizationId: orgId,
      type: 'DRUG',
      code: 'DRG-LAM25',
      name: 'LAMOTRIGINE TAB 25MG',
      unit: 'TAB',
      reorderLevel: 60,
      unitCostCents: 280,
      unitSellingCents: 680,
      active: true,
      drugDetails: {
        genericName: 'Lamotrigine',
        brandName: 'PMS-Lamotrigine',
        strength: '25MG',
        dosageForm: 'Tablet',
        dangerousDrug: false,
        requiresExpiryTracking: true
      }
    },
    {
      id: '80000000-0000-4000-8000-000000000003',
      organizationId: orgId,
      type: 'DRUG',
      code: 'DRG-LOR1-DD',
      name: 'LORAZEPAM 1MG TAB (DD)',
      unit: 'TAB',
      reorderLevel: 40,
      unitCostCents: 220,
      unitSellingCents: 600,
      active: true,
      drugDetails: {
        genericName: 'Lorazepam',
        brandName: 'Ativan',
        strength: '1MG',
        dosageForm: 'Tablet',
        dangerousDrug: true,
        requiresExpiryTracking: true
      }
    },
    {
      id: '80000000-0000-4000-8000-000000000004',
      organizationId: orgId,
      type: 'DRUG',
      code: 'DRG-NMN500',
      name: 'NMN (NICOTINAMIDE-MONONUCLEOTIDE 500MG)',
      unit: 'CAP',
      reorderLevel: 30,
      unitCostCents: 800,
      unitSellingCents: 1800,
      active: true,
      drugDetails: {
        genericName: 'Nicotinamide Mononucleotide',
        brandName: 'CN Medical Supplement',
        strength: '500MG',
        dosageForm: 'Capsule',
        dangerousDrug: false,
        requiresExpiryTracking: true
      }
    },
    {
      id: '80000000-0000-4000-8000-000000000005',
      organizationId: orgId,
      type: 'CONSUMABLE',
      code: 'WHS-MASK50',
      name: 'SURGICAL MASK ASTM LEVEL 3 (BOX/50)',
      unit: 'BOX',
      reorderLevel: 20,
      unitCostCents: 3500,
      unitSellingCents: 6000,
      active: true,
      drugDetails: null
    },
    {
      id: '80000000-0000-4000-8000-000000000006',
      organizationId: orgId,
      type: 'GENERAL',
      code: 'WHS-ALC500',
      name: 'ISOPROPYL ALCOHOL SWABS (BOX/200)',
      unit: 'BOX',
      reorderLevel: 15,
      unitCostCents: 2200,
      unitSellingCents: 4000,
      active: true,
      drugDetails: null
    }
  ];

  // Stock Batches & Immutable Signed Stock Movements (reconciled 1-to-1!)
  const stockBatches = [
    {
      id: '81000000-0000-4000-8000-000000000001',
      inventoryItemId: inventoryItems[0].id,
      clinicId: clinics[0].id,
      batchNumber: 'PRO-B2027A',
      expiryDate: '2027-03-31',
      quantityAvailable: 40, // <= reorderLevel 50 => LOW_STOCK alert on dashboard!
      unitCostCents: 120,
      receivedAt: '2026-10-01T09:00:00Z'
    },
    {
      id: '81000000-0000-4000-8000-000000000002',
      inventoryItemId: inventoryItems[0].id,
      clinicId: clinics[0].id,
      batchNumber: 'PRO-B2027B',
      expiryDate: '2027-09-30',
      quantityAvailable: 120,
      unitCostCents: 120,
      receivedAt: '2026-11-15T09:00:00Z'
    },
    {
      id: '81000000-0000-4000-8000-000000000003',
      inventoryItemId: inventoryItems[1].id,
      clinicId: clinics[0].id,
      batchNumber: 'LAM-B2027A',
      expiryDate: '2027-06-30',
      quantityAvailable: 25, // LOW_STOCK (25 <= 60)
      unitCostCents: 280,
      receivedAt: '2026-10-10T09:00:00Z'
    },
    {
      id: '81000000-0000-4000-8000-000000000004',
      inventoryItemId: inventoryItems[2].id,
      clinicId: clinics[0].id,
      batchNumber: 'LOR-DD-27A',
      expiryDate: '2027-08-31',
      quantityAvailable: 90,
      unitCostCents: 220,
      receivedAt: '2026-10-20T09:00:00Z'
    },
    {
      id: '81000000-0000-4000-8000-000000000005',
      inventoryItemId: inventoryItems[3].id,
      clinicId: clinics[0].id,
      batchNumber: 'NMN-27A',
      expiryDate: '2027-05-31',
      quantityAvailable: 0, // OUT_OF_STOCK alert on dashboard!
      unitCostCents: 800,
      receivedAt: '2026-09-01T09:00:00Z'
    },
    {
      id: '81000000-0000-4000-8000-000000000006',
      inventoryItemId: inventoryItems[4].id,
      clinicId: clinics[0].id,
      batchNumber: 'MASK-28A',
      expiryDate: '2028-12-31',
      quantityAvailable: 45,
      unitCostCents: 3500,
      receivedAt: '2026-10-05T09:00:00Z'
    },
    {
      id: '81000000-0000-4000-8000-000000000007',
      inventoryItemId: inventoryItems[5].id,
      clinicId: clinics[0].id,
      batchNumber: 'ALC-28A',
      expiryDate: '2028-06-30',
      quantityAvailable: 10, // LOW_STOCK in warehouse
      unitCostCents: 2200,
      receivedAt: '2026-10-05T09:00:00Z'
    }
  ];

  const stockMovements = stockBatches
    .filter((b) => b.quantityAvailable > 0)
    .map((b, idx) => ({
      id: `82000000-0000-4000-8000-00000000000${idx + 1}`,
      clinicId: b.clinicId,
      inventoryItemId: b.inventoryItemId,
      batchId: b.id,
      movementType: 'OPENING',
      signedQuantity: b.quantityAvailable,
      unitCostCents: b.unitCostCents,
      referenceType: 'SEED',
      referenceId: b.id,
      reason: 'Initial opening stock balance',
      actorId: users[3].id,
      occurredAt: b.receivedAt
    }));

  const controlledDrugEntries = [
    {
      id: '83000000-0000-4000-8000-000000000001',
      clinicId: clinics[0].id,
      inventoryItemId: inventoryItems[2].id,
      patientId: null,
      doctorId: null,
      movementType: 'OPENING',
      signedQuantity: 90,
      runningBalance: 90,
      batchNumber: 'LOR-DD-27A',
      recordedBy: users[3].id,
      recordedAt: '2026-10-20T09:00:00Z'
    }
  ];

  // Charge Accounts & Charge Items
  const chargeAccounts = clinics.flatMap((c) => [
    { id: `ca-${c.code}-cash`, clinicId: c.id, accountName: 'Cash 現金', source: 'CASH', feePercent: 0, minFeeCents: 0, accountType: 'NORMAL', posEnabled: false, active: true },
    { id: `ca-${c.code}-pos`, clinicId: c.id, accountName: 'Visa / Master POS', source: 'POS_CARD', feePercent: 1.8, minFeeCents: 200, accountType: 'NORMAL', posEnabled: true, active: true },
    { id: `ca-${c.code}-alipay`, clinicId: c.id, accountName: 'AlipayHK', source: 'ALIPAY', feePercent: 1.2, minFeeCents: 0, accountType: 'NORMAL', posEnabled: true, active: true },
    { id: `ca-${c.code}-ar`, clinicId: c.id, accountName: 'Insurance AR 保險應收帳', source: 'INSURANCE', feePercent: 0, minFeeCents: 0, accountType: 'AR', posEnabled: false, active: true }
  ]);

  const chargeItems = clinics.flatMap((c) => [
    { id: `ci-${c.code}-1`, clinicId: c.id, categoryName: 'Consultation', name: 'Specialist Consultation 專科診金', feeCents: 120000, active: true },
    { id: `ci-${c.code}-2`, clinicId: c.id, categoryName: 'Consultation', name: 'General Consultation 普通科診金', feeCents: 45000, active: true },
    { id: `ci-${c.code}-3`, clinicId: c.id, categoryName: 'Therapy', name: 'Psychotherapy Session 心理治療 (45m)', feeCents: 150000, active: true },
    { id: `ci-${c.code}-4`, clinicId: c.id, categoryName: 'Procedure', name: 'ECG Resting 心電圖檢查', feeCents: 35000, active: true }
  ]);

  // Sample historical Consultation + Invoice + Payment + POS record
  const consultations = [
    {
      id: '90000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[2].id,
      queueEntryId: null,
      status: 'FINALIZED',
      presentingComplaint: 'Difficulty initiating sleep for 3 weeks amid tax-season workload.',
      medicalHistory: 'No prior psychiatric hospitalization. Known mild gastric sensitivity to NSAIDs.',
      examination: 'Alert, oriented, euthymic-to-mildly anxious affect, BP 122/78 mmHg, HR 74 bpm.',
      assessment: 'Primary insomnia / acute work stress reaction',
      treatmentPlan: 'Sleep hygiene counseling; review in 2 weeks.',
      diagnoses: [
        { codeSystem: 'HKCTT', code: 'HKCTT-F51.0', term: 'Nonorganic insomnia', isPrimary: true }
      ],
      prescriptionIds: [],
      laboratoryOrderIds: [],
      documentIds: [],
      version: 1,
      createdAt: `${referenceDate}T09:15:00+08:00`,
      finalizedAt: `${referenceDate}T09:35:00+08:00`,
      updatedAt: `${referenceDate}T09:35:00+08:00`
    }
  ];

  const consultationVersions = [
    {
      id: '90100000-0000-4000-8000-000000000001',
      consultationId: consultations[0].id,
      versionNumber: 1,
      presentingComplaint: consultations[0].presentingComplaint,
      medicalHistory: consultations[0].medicalHistory,
      examination: consultations[0].examination,
      assessment: consultations[0].assessment,
      treatmentPlan: consultations[0].treatmentPlan,
      amendmentReason: 'Original finalized record',
      authorId: users[0].id,
      recordedAt: consultations[0].finalizedAt
    }
  ];

  const invoices = [
    {
      id: '91000000-0000-4000-8000-000000000001',
      organizationId: orgId,
      invoiceNumber: 'INV-PH303A-000001',
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[2].id,
      consultationId: consultations[0].id,
      queueEntryId: null,
      status: 'PAID',
      items: [
        { id: 'ii-1', category: 'Consultation', description: 'Specialist Consultation 專科診金', quantity: 1, unitPriceCents: 120000, lineTotalCents: 120000 }
      ],
      subtotalCents: 120000,
      discountCents: 0,
      creditCents: 0,
      totalCents: 120000,
      paidCents: 120000,
      outstandingCents: 0,
      voidReason: null,
      issuedAt: `${referenceDate}T09:38:00+08:00`,
      createdAt: `${referenceDate}T09:36:00+08:00`
    },
    {
      id: '91000000-0000-4000-8000-000000000002',
      organizationId: orgId,
      invoiceNumber: 'INV-PH303A-000002',
      clinicId: clinics[0].id,
      doctorId: doctors[1].id,
      patientId: patients[1].id,
      consultationId: null,
      queueEntryId: null,
      status: 'PARTIALLY_PAID',
      items: [
        { id: 'ii-2', category: 'Consultation', description: 'General Consultation 普通科診金', quantity: 1, unitPriceCents: 45000, lineTotalCents: 45000 },
        { id: 'ii-3', category: 'Laboratory', description: 'Comprehensive Metabolic & Lipid Panel', quantity: 1, unitPriceCents: 65000, lineTotalCents: 65000 }
      ],
      subtotalCents: 110000,
      discountCents: 10000,
      creditCents: 0,
      totalCents: 100000,
      paidCents: 20000,
      outstandingCents: 80000, // Insurance AR balance
      voidReason: null,
      issuedAt: `${referenceDate}T09:45:00+08:00`,
      createdAt: `${referenceDate}T09:44:00+08:00`
    }
  ];

  const payments = [
    {
      id: '92000000-0000-4000-8000-000000000001',
      invoiceId: invoices[0].id,
      clinicId: clinics[0].id,
      chargeAccountId: `ca-${clinics[0].code}-pos`,
      method: 'CARD_POS',
      amountCents: 120000,
      posTerminalCode: 'POS-PH303A-01',
      idempotencyKey: 'seed-pay-1',
      receivedBy: users[2].id,
      receivedAt: `${referenceDate}T09:40:00+08:00`
    },
    {
      id: '92000000-0000-4000-8000-000000000002',
      invoiceId: invoices[1].id,
      clinicId: clinics[0].id,
      chargeAccountId: `ca-${clinics[0].code}-alipay`,
      method: 'ALIPAY',
      amountCents: 20000,
      posTerminalCode: 'POS-PH303A-02',
      idempotencyKey: 'seed-pay-2',
      receivedBy: users[2].id,
      receivedAt: `${referenceDate}T09:46:00+08:00`
    }
  ];

  const posTerminals = [
    { id: 'pos-1', clinicId: clinics[0].id, terminalCode: 'POS-PH303A-01', accountName: 'Visa / Master POS', active: true },
    { id: 'pos-2', clinicId: clinics[0].id, terminalCode: 'POS-PH303A-02', accountName: 'AlipayHK', active: true },
    { id: 'pos-3', clinicId: clinics[1].id, terminalCode: 'POS-TOP2001-01', accountName: 'Visa / Master POS', active: true },
    { id: 'pos-4', clinicId: clinics[2].id, terminalCode: 'POS-TST-01', accountName: 'Visa / Master POS', active: true }
  ];

  const posTransactions = [
    { id: 'postx-1', clinicId: clinics[0].id, terminalCode: 'POS-PH303A-01', accountName: 'Visa / Master POS', paymentId: payments[0].id, amountCents: 120000, occurredAt: payments[0].receivedAt },
    { id: 'postx-2', clinicId: clinics[0].id, terminalCode: 'POS-PH303A-02', accountName: 'AlipayHK', paymentId: payments[1].id, amountCents: 20000, occurredAt: payments[1].receivedAt }
  ];

  // Expenses & Accounts Payable
  const payees = [
    { id: 'pay-1', clinicId: clinics[0].id, name: 'HK Medical Supplies Ltd', phone: '+852-25551000' },
    { id: 'pay-2', clinicId: clinics[0].id, name: 'CLP / Hongkong Electric', phone: '+852-28873411' },
    { id: 'pay-3', clinicId: clinics[0].id, name: 'PathLab Diagnostics HK', phone: '+852-26669000' }
  ];

  const expenseCategories = [
    { id: 'ec-1', clinicId: clinics[0].id, name: 'Medical Consumables 醫療耗材' },
    { id: 'ec-2', clinicId: clinics[0].id, name: 'Utilities 水電雜費' },
    { id: 'ec-3', clinicId: clinics[0].id, name: 'Laboratory Fees 化驗費用' },
    { id: 'ec-4', clinicId: clinics[0].id, name: 'Rent & Management 租金及管理費' }
  ];

  const paymentMethods = ['Bank Transfer 銀行轉帳', 'Cheque 支票', 'Petty Cash 零用現金', 'Corporate Card 公司卡'];

  const expenses = [
    {
      id: 'exp-1',
      clinicId: clinics[0].id,
      expenseDate: referenceDate,
      payeeName: 'CLP / Hongkong Electric',
      categoryName: 'Utilities 水電雜費',
      paymentMethod: 'Bank Transfer 銀行轉帳',
      amountCents: 385000,
      remarks: 'Monthly clinic electricity statement',
      createdBy: users[4].id,
      createdAt: nowIso
    }
  ];

  const accountsPayable = [
    {
      id: 'ap-1',
      clinicId: clinics[0].id,
      entryDate: referenceDate,
      settledDate: null,
      settled: false,
      payeeName: 'HK Medical Supplies Ltd',
      categoryName: 'Medical Consumables 醫療耗材',
      paymentMethod: 'Cheque 支票',
      amountCents: 640000,
      remarks: 'Invoice #SUP-2026-881',
      createdBy: users[4].id
    }
  ];

  // Laboratory Catalog, Lab Orders, Preapprovals, Recalls, Voice Messages, Reminders
  const laboratoryTests = [
    { id: 'lt-1', laboratoryName: 'PathLab Diagnostics HK', testCode: 'CBC', testName: 'Complete Blood Count 全血球計算', costCents: 9000, priceCents: 22000 },
    { id: 'lt-2', laboratoryName: 'PathLab Diagnostics HK', testCode: 'CMP', testName: 'Comprehensive Metabolic & Lipid Panel 肝腎血脂全套', costCents: 28000, priceCents: 65000 },
    { id: 'lt-3', laboratoryName: 'HK Clinical Lab', testCode: 'TSH', testName: 'Thyroid Function (TSH / Free T4) 甲狀腺功能', costCents: 19000, priceCents: 45000 }
  ];

  const labOrders = [
    {
      id: 'lab-1',
      consultationId: consultations[0].id,
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[2].id,
      laboratoryName: 'PathLab Diagnostics HK',
      items: [laboratoryTests[2]],
      status: 'SPECIMEN_COLLECTED',
      resultSummary: 'TSH 2.1 mIU/L ( within reference range )',
      orderedAt: `${referenceDate}T09:30:00+08:00`
    }
  ];

  const insurancePreapprovals = [
    {
      id: 'pre-1',
      clinicId: clinics[0].id,
      patientId: patients[1].id,
      doctorId: doctors[1].id,
      insurerName: 'AIA HK (Synthetic)',
      status: 'APPROVED',
      validUntil: '2027-03-31',
      referenceNo: 'PA-2026-9910'
    }
  ];

  const voiceMessages = [
    {
      id: 'vm-1',
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      recordedAt: `${referenceDate}T08:45:00+08:00`,
      transcript: 'Callback request from patient CNS-00000001 confirming 10:00 AM arrival.',
      reviewed: false
    }
  ];

  const recalls = [
    {
      id: 'rec-1',
      clinicId: clinics[0].id,
      doctorId: doctors[0].id,
      patientId: patients[2].id,
      recallDate: referenceDate,
      note: '2-week sleep & blood test review',
      status: 'PENDING',
      contacted: false,
      createdAt: nowIso
    }
  ];

  // Dictionaries, Address Book, Printer Templates & Document Templates
  const medicalDictionary = [
    { id: 'md-1', category: 'Allergy', term: 'Penicillin', code: 'HKCTT-ALG-001' },
    { id: 'md-2', category: 'Allergy', term: 'NSAIDs', code: 'HKCTT-ALG-002' },
    { id: 'md-3', category: 'Diagnosis', term: 'Nonorganic insomnia', code: 'HKCTT-F51.0' },
    { id: 'md-4', category: 'Diagnosis', term: 'Generalized anxiety disorder', code: 'HKCTT-F41.1' },
    { id: 'md-5', category: 'Diagnosis', term: 'Essential hypertension', code: 'HKCTT-I10' },
    { id: 'md-6', category: 'Procedure', term: '12-Lead Resting Electrocardiogram', code: 'HKCTT-PRC-93000' },
    { id: 'md-7', category: 'Vaccine', term: 'Seasonal Influenza Quadrivalent Vaccine', code: 'HKCTT-VAC-FLU4' }
  ];

  const doctorDictionary = [
    { id: 'dd-1', doctorId: doctors[0].id, kind: 'Action', term: 'Sleep hygiene & CBT-I structured advice given', code: 'ACT-CBTI', subCategory: 'Counseling' },
    { id: 'dd-2', doctorId: doctors[0].id, kind: 'Instruction', term: 'Take 1 tablet nocte as needed for acute anxiety', code: 'SIG-NOCTE', subCategory: 'Posology' }
  ];

  const addressBook = [
    { id: 'ab-1', doctorId: doctors[0].id, name: 'Dr Wong Specialist Clinic', isReferrer: true, phone: '+852-25221100', fax: '+852-25221101', address: 'Central Building, HK', mobile: '+852-90011223', email: 'referral@drwong.example.test' },
    { id: 'ab-2', doctorId: null, name: 'PathLab Diagnostics HK', isReferrer: false, phone: '+852-26669000', fax: '+852-26669001', address: 'Kowloon Bay Lab Centre', mobile: '', email: 'orders@pathlab.example.test' }
  ];

  const printerPresets = ['預設文件', '藥物標籤', '病歷咭標籤', '其它文件', '摘要標籤', '覆診咭', '帳單', '化驗樣本標籤', '郵遞標籤'];
  const printerTemplates = printerPresets.map((preset, idx) => ({
    id: `prt-${idx + 1}`,
    clinicId: clinics[0].id,
    presetType: preset,
    printerName: preset.includes('標籤') ? 'CNS-Label-Zebra-ZD421' : 'CNS-Laser-HP-A4',
    deviceName: preset.includes('標籤') ? 'USB002_LABEL' : 'NET001_LASER',
    paperSize: preset.includes('標籤') ? '70x45mm' : 'A4',
    marginLeftMm: preset.includes('標籤') ? 3 : 12,
    marginRightMm: preset.includes('標籤') ? 3 : 12,
    marginTopMm: preset.includes('標籤') ? 3 : 15,
    marginBottomMm: preset.includes('標籤') ? 3 : 15
  }));

  const documentTemplates = [
    {
      id: 'tpl-mc',
      doctorId: doctors[0].id,
      name: '到診／病假證明書 Medical Certificate',
      category: 'Certificate',
      title: '醫療證明書 MEDICAL CERTIFICATE',
      printerName: 'CNS-Laser-HP-A4',
      docType: 'CERTIFICATE',
      htmlBody: '<section class="document"><header><h1>{{clinic.nameEn}}</h1><h2>{{clinic.nameZh}}</h2><p>{{clinic.address}} · {{clinic.phone}}</p></header><hr/><h3>{{document.title}}</h3><p>This is to certify that <strong>{{patient.displayName}}</strong> (Patient No: {{patient.code}}) attended this clinic on {{document.date}}.</p><p>Clinical Diagnosis: {{document.diagnosis}}</p><p>Recommended medical leave: <strong>{{document.restDays}}</strong> day(s).</p><p>{{document.content}}</p><footer><p>__________________________</p><p><strong>{{doctor.displayName}}</strong> ({{doctor.printTitle}})</p></footer></section>'
    },
    {
      id: 'tpl-ref',
      doctorId: doctors[0].id,
      name: '專科轉介信 Specialist Referral Letter',
      category: 'Referral',
      title: '專科轉介信 REFERRAL LETTER',
      printerName: 'CNS-Laser-HP-A4',
      docType: 'REFERRAL',
      htmlBody: '<section class="document"><header><h1>{{clinic.nameEn}}</h1><h2>{{clinic.nameZh}}</h2><p>{{clinic.address}} · {{clinic.phone}}</p></header><hr/><h3>{{document.title}}</h3><p>Date: {{document.date}}</p><p>Re: <strong>{{patient.displayName}}</strong> ({{patient.code}}, DOB: {{patient.dob}})</p><p>Dear Colleague,</p><p>{{document.content}}</p><footer><p>Yours sincerely,</p><p><strong>{{doctor.displayName}}</strong></p></footer></section>'
    }
  ];

  // Notifications across CSX categories
  const notifications = [
    { id: 'ntf-1', clinicId: clinics[0].id, category: '新隊列', title: '病人已登記輪候 (#001)', body: 'CNS-00000001 陳大文 已到達 PH303A 等候診症。', createdAt: `${referenceDate}T09:52:00+08:00` },
    { id: 'ntf-2', clinicId: clinics[0].id, category: '待開賬單', title: '保險應收帳跟進', body: 'INV-PH303A-000002 尚有 HK$800.00 保險應收餘額。', createdAt: `${referenceDate}T09:46:00+08:00` },
    { id: 'ntf-3', clinicId: clinics[0].id, category: '系統通知', title: '低庫存提示', body: 'NMN 500MG (0) 及 PROPRANOLOL 10MG (40) 低於訂購水平。', createdAt: `${referenceDate}T09:00:00+08:00` },
    { id: 'ntf-4', clinicId: clinics[0].id, category: 'HealsPayment', title: 'Heals 結算同步就緒', body: 'PH303A 今日電子支付通道連線正常。', createdAt: `${referenceDate}T08:30:00+08:00` }
  ];

  const auditLogs = [];
  appendTamperEvidentAuditEvent(auditLogs, {
    organizationId: orgId,
    clinicId: clinics[0].id,
    actorId: users[1].id,
    actorUsername: 'admin',
    action: 'SYSTEM_SEED_INITIALIZED',
    resourceType: 'SYSTEM',
    resourceId: orgId,
    result: 'SUCCESS',
    occurredAt: nowIso,
    requestId: 'seed-init',
    reason: 'Initial CN Solutions v2.0.0 synthetic data setup'
  });
  const auditManifests = [createSignedAuditBatchManifest(auditLogs, { batchSequence: 1 })];

  const journalEntries = [
    createBalancedJournalEntry({
      clinicId: clinics[0].id,
      referenceType: 'INVOICE',
      referenceId: invoices[0].id,
      description: 'Issued INV-PH303A-000001',
      actorId: users[2].id,
      occurredAt: invoices[0].issuedAt,
      lines: [
        { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, accountName: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.name, debitCents: 120000 },
        { accountCode: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.code, accountName: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.name, creditCents: 120000 }
      ]
    }),
    createBalancedJournalEntry({
      clinicId: clinics[0].id,
      referenceType: 'PAYMENT',
      referenceId: payments[0].id,
      description: 'Card POS settlement INV-PH303A-000001',
      actorId: users[2].id,
      occurredAt: payments[0].receivedAt,
      lines: [
        { accountCode: FINANCIAL_ACCOUNTS.CARD_CLEARING.code, accountName: FINANCIAL_ACCOUNTS.CARD_CLEARING.name, debitCents: 120000 },
        { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, accountName: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.name, creditCents: 120000 }
      ]
    }),
    createBalancedJournalEntry({
      clinicId: clinics[0].id,
      referenceType: 'INVOICE',
      referenceId: invoices[1].id,
      description: 'Issued INV-PH303A-000002 (with HK$100 discount)',
      actorId: users[2].id,
      occurredAt: invoices[1].issuedAt,
      lines: [
        { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, accountName: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.name, debitCents: 100000 },
        { accountCode: FINANCIAL_ACCOUNTS.DISCOUNT_CONTRA.code, accountName: FINANCIAL_ACCOUNTS.DISCOUNT_CONTRA.name, debitCents: 10000 },
        { accountCode: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.code, accountName: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.name, creditCents: 45000 },
        { accountCode: FINANCIAL_ACCOUNTS.LABORATORY_REVENUE.code, accountName: FINANCIAL_ACCOUNTS.LABORATORY_REVENUE.name, creditCents: 65000 }
      ]
    }),
    createBalancedJournalEntry({
      clinicId: clinics[0].id,
      referenceType: 'PAYMENT',
      referenceId: payments[1].id,
      description: 'Alipay partial settlement INV-PH303A-000002',
      actorId: users[2].id,
      occurredAt: payments[1].receivedAt,
      lines: [
        { accountCode: FINANCIAL_ACCOUNTS.ALIPAY_CLEARING.code, accountName: FINANCIAL_ACCOUNTS.ALIPAY_CLEARING.name, debitCents: 20000 },
        { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, accountName: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.name, creditCents: 20000 }
      ]
    }),
    createBalancedJournalEntry({
      clinicId: clinics[0].id,
      referenceType: 'EXPENSE',
      referenceId: expenses[0].id,
      description: 'Monthly clinic electricity statement',
      actorId: users[4].id,
      occurredAt: nowIso,
      lines: [
        { accountCode: FINANCIAL_ACCOUNTS.OPERATING_EXPENSE.code, accountName: FINANCIAL_ACCOUNTS.OPERATING_EXPENSE.name, debitCents: 385000 },
        { accountCode: FINANCIAL_ACCOUNTS.CASH_ON_HAND.code, accountName: FINANCIAL_ACCOUNTS.CASH_ON_HAND.name, creditCents: 385000 }
      ]
    })
  ];

  const baseState = {
    meta: {
      schemaVersion: '2.0.0',
      seededAt: nowIso
    },
    organizations: [
      { id: orgId, code: 'CNS', name: 'CN Solutions Medical Group', currency: 'HKD', timezone: 'Asia/Hong_Kong', createdAt: nowIso }
    ],
    clinics,
    doctors,
    roles,
    permissions: [...ALL_PERMISSIONS],
    users,
    sessions: [],
    mfaChallenges: [],
    patients,
    patientCodeSequences: { [orgId]: patients.length },
    patientCallLogs: [
      { id: 'cl-1', patientId: patients[0].id, clinicId: clinics[0].id, summary: 'Confirmed 10:00 AM follow-up slot by phone.', recordedBy: users[2].id, calledAt: `${referenceDate}T08:50:00+08:00` }
    ],
    appointments,
    appointmentNotes,
    publicHolidays,
    queueEntries,
    queueCounters: { [`${clinics[0].id}:${referenceDate}`]: 1 },
    recalls,
    appointmentReminders: [],
    voiceMessages,
    insurancePreapprovals,
    consultations,
    consultationVersions,
    healthMeasurements: [
      { id: 'hm-1', patientId: patients[2].id, clinicId: clinics[0].id, consultationId: consultations[0].id, systolicBp: 122, diastolicBp: 78, heartRate: 74, temperatureC: 36.6, weightKg: 68.5, heightCm: 173, spo2Percent: 99, bloodGlucose: 5.2, recordedBy: users[0].id, recordedAt: `${referenceDate}T09:12:00+08:00` }
    ],
    prescriptions: [],
    dispensations: [],
    labOrders,
    laboratoryTests,
    clinicalDocuments: [],
    inventoryItems,
    stockBatches,
    stockMovements,
    controlledDrugEntries,
    chargeAccounts,
    chargeItems,
    invoices,
    invoiceSequence: 2,
    payments,
    refunds: [],
    creditNotes: [],
    posTerminals,
    posTransactions,
    payees,
    expenseCategories,
    paymentMethods,
    expenses,
    accountsPayable,
    systemSettings: { [orgId]: { ...DEFAULT_SYSTEM_SETTINGS } },
    clinicSettings: {},
    doctorSettings: {},
    printerTemplates,
    documentTemplates,
    medicalDictionary,
    doctorDictionary,
    addressBook,
    notifications,
    integrationSettings: [
      { id: 'int-sms', providerKey: 'SMS', enabled: true, endpointUrl: 'https://sms-gateway.internal.local' },
      { id: 'int-email', providerKey: 'EMAIL', enabled: true, endpointUrl: 'smtp://mail.internal.local:587' },
      { id: 'int-pos', providerKey: 'POS', enabled: true, endpointUrl: 'local://pos-bridge' },
      { id: 'int-ehrss', providerKey: 'EHRSS', enabled: true, endpointUrl: 'https://ehrss-adapter.internal.local' },
      { id: 'int-hkctt', providerKey: 'HKCTT', enabled: true, endpointUrl: 'local://hkctt-terminology' },
      { id: 'int-heals', providerKey: 'HEALS', enabled: false, endpointUrl: '' }
    ],
    outboxEvents: [],
    idempotencyRecords: {},
    financialAccounts: Object.values(FINANCIAL_ACCOUNTS),
    journalEntries,
    consultationDrafts: [],
    consultationAmendments: [],
    prescriptionVersions: [],
    clinicalDocumentVersions: [],
    consultationEvents: [],
    patientMerges: [],
    reconciliationRuns: [],
    reconciliationExceptions: [],
    lastBackupVerification: { verifiedAt: nowIso, rpoMinutes: 5, rtoMinutes: 60, unresolvedErrors: 0 },
    auditManifests,
    auditLogs
  };
  baseState.reportProjections = rebuildIncrementalReportProjections(baseState);
  return baseState;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = path.resolve(__dirname, '../../apps/api/data/cns-store.json');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(createInitialSeedState(), null, 2), 'utf8');
  console.log('Seeded CN Solutions store at', target);
}
