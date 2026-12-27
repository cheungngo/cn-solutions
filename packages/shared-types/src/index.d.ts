export type SupportedLocale = 'zh-Hant' | 'zh-Hans' | 'en';
export type Gender = 'MALE' | 'FEMALE' | 'UNKNOWN';
export type AppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type QueueStatus = 'WAITING' | 'CALLING' | 'IN_CONSULTATION' | 'POST_CONSULTATION' | 'COMPLETED' | 'CANCELLED';
export type TaskStatus = 'NOT_REQUIRED' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
export type ConsultationStatus = 'DRAFT' | 'FINALIZED' | 'AMENDED' | 'ENTERED_IN_ERROR';
export type InventoryItemType = 'DRUG' | 'CONSUMABLE' | 'GENERAL';
export type StockMovementType =
  | 'OPENING' | 'PURCHASE' | 'DISPENSE' | 'STOCK_OUT' | 'RETURN'
  | 'TRANSFER_IN' | 'TRANSFER_OUT' | 'ADJUSTMENT' | 'DISPOSAL' | 'REVERSAL';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'VOIDED' | 'REFUNDED';
export type ReportScope = 'CLINIC' | 'DOCTOR' | 'MANAGEMENT';
export type ReportPeriod = 'DAILY' | 'MONTHLY' | 'CUSTOM';

export interface UserContext {
  userId: string;
  username: string;
  displayName: string;
  organizationId: string;
  roles: string[];
  permissions: Set<string>;
  clinicIds: Set<string>;
  doctorIds: Set<string>;
  linkedDoctorId?: string | null;
  restrictPatientData: boolean;
  restrictMedicalRecords: boolean;
  active: boolean;
}

export interface ResourceContext {
  organizationId: string;
  clinicId: string;
  doctorId?: string | null;
  category: 'GENERAL' | 'PATIENT' | 'MEDICAL';
  isExport?: boolean;
}
