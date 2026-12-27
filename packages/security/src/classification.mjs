// Section 15.1: Five-tier Medical Data Classification
export const DataClassification = Object.freeze({
  L0_PUBLIC: 'L0_PUBLIC',
  L1_INTERNAL: 'L1_INTERNAL',
  L2_CONFIDENTIAL: 'L2_CONFIDENTIAL',
  L3_SENSITIVE_PII: 'L3_SENSITIVE_PII',
  L4_HIGHLY_SENSITIVE_CLINICAL: 'L4_HIGHLY_SENSITIVE_CLINICAL'
});

export const FIELD_CLASSIFICATION = Object.freeze({
  openTime: DataClassification.L0_PUBLIC,
  closeTime: DataClassification.L0_PUBLIC,
  chargeItems: DataClassification.L1_INTERNAL,
  printerTemplates: DataClassification.L1_INTERNAL,
  subtotalCents: DataClassification.L2_CONFIDENTIAL,
  totalCents: DataClassification.L2_CONFIDENTIAL,
  payeeName: DataClassification.L2_CONFIDENTIAL,
  documentNumber: DataClassification.L3_SENSITIVE_PII,
  otherDocumentNumber: DataClassification.L3_SENSITIVE_PII,
  mobile: DataClassification.L3_SENSITIVE_PII,
  telephone: DataClassification.L3_SENSITIVE_PII,
  addresses: DataClassification.L3_SENSITIVE_PII,
  dateOfBirth: DataClassification.L3_SENSITIVE_PII,
  presentingComplaint: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  medicalHistory: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  examination: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  assessment: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  treatmentPlan: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  diagnoses: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  prescriptionItems: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  familyHistory: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL,
  allergies: DataClassification.L4_HIGHLY_SENSITIVE_CLINICAL
});

export function classifyField(fieldName) {
  return FIELD_CLASSIFICATION[fieldName] || DataClassification.L1_INTERNAL;
}
