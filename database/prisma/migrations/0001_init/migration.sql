-- CN Solutions Initial PostgreSQL Schema & Concurrency Constraints
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

CREATE TABLE IF NOT EXISTS patient_code_sequences (
  organization_id UUID PRIMARY KEY,
  last_number BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS queue_counters (
  clinic_id UUID NOT NULL,
  business_date DATE NOT NULL,
  last_number INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (clinic_id, business_date)
);

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "organizationId" UUID NOT NULL,
  "clinicId" UUID NOT NULL,
  "doctorId" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "startAt" TIMESTAMPTZ(3) NOT NULL,
  "endAt" TIMESTAMPTZ(3) NOT NULL,
  status TEXT NOT NULL DEFAULT 'SCHEDULED',
  "durationMinutes" INTEGER NOT NULL,
  note TEXT,
  memo TEXT,
  "createdBy" UUID NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT valid_appointment_duration CHECK ("endAt" > "startAt")
);

-- Prevent a doctor from being double-booked across clinics for overlapping active intervals
ALTER TABLE appointments
  ADD CONSTRAINT prevent_doctor_overlap
  EXCLUDE USING gist (
    "organizationId" WITH =,
    "doctorId" WITH =,
    tstzrange("startAt", "endAt", '[)') WITH &&
  )
  WHERE (status IN ('SCHEDULED', 'CONFIRMED', 'CHECKED_IN'));

CREATE TABLE IF NOT EXISTS stock_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_item_id UUID NOT NULL,
  clinic_id UUID NOT NULL,
  batch_number TEXT NOT NULL,
  expiry_date DATE,
  quantity_available INTEGER NOT NULL CHECK (quantity_available >= 0),
  unit_cost_cents BIGINT NOT NULL CHECK (unit_cost_cents >= 0),
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
