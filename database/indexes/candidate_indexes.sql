-- Section 25.1: Workload-Targeted Composite Database Indexes
CREATE INDEX IF NOT EXISTS idx_appointments_clinic_doctor_start
  ON appointments ("clinicId", "doctorId", "startAt");

CREATE INDEX IF NOT EXISTS idx_queue_clinic_status_checkin
  ON queue_entries (clinic_id, status, arrived_at);

CREATE INDEX IF NOT EXISTS idx_consultations_patient_date_desc
  ON consultations (patient_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_consultation_versions_consult_ver
  ON consultation_versions (consultation_id, version_number);

CREATE INDEX IF NOT EXISTS idx_prescriptions_consult_status
  ON prescriptions (consultation_id, status);

CREATE INDEX IF NOT EXISTS idx_stock_batches_fefo
  ON stock_batches (clinic_id, inventory_item_id, expiry_date, id);

CREATE INDEX IF NOT EXISTS idx_stock_movements_item_clinic_time
  ON stock_movements (inventory_item_id, clinic_id, occurred_at);

CREATE INDEX IF NOT EXISTS idx_invoices_clinic_issued
  ON invoices (clinic_id, issued_at);

CREATE INDEX IF NOT EXISTS idx_payments_invoice_received
  ON payments (invoice_id, received_at);

CREATE INDEX IF NOT EXISTS idx_audit_clinic_occurred
  ON audit_logs (clinic_id, occurred_at);

CREATE INDEX IF NOT EXISTS idx_outbox_status_next_attempt
  ON outbox_events (status, next_attempt_at);
