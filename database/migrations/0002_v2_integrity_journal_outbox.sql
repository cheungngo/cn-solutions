-- CN Solutions v2.0.0 Migration: Double-Entry Journal, Immutable Clinical Versions, Outbox Retry & Audit Batches

CREATE TABLE IF NOT EXISTS financial_accounts (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL,
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  reversals_entry_id UUID,
  description TEXT NOT NULL,
  total_debit_cents BIGINT NOT NULL CHECK (total_debit_cents >= 0),
  total_credit_cents BIGINT NOT NULL CHECK (total_credit_cents = total_debit_cents),
  actor_id UUID NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journal_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id UUID NOT NULL REFERENCES journal_entries(id),
  line_number INTEGER NOT NULL,
  account_code TEXT NOT NULL REFERENCES financial_accounts(code),
  debit_cents BIGINT NOT NULL DEFAULT 0 CHECK (debit_cents >= 0),
  credit_cents BIGINT NOT NULL DEFAULT 0 CHECK (credit_cents >= 0),
  memo TEXT,
  CONSTRAINT single_sided_journal_line CHECK (
    (debit_cents > 0 AND credit_cents = 0) OR (credit_cents > 0 AND debit_cents = 0)
  )
);

CREATE TABLE IF NOT EXISTS consultation_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID NOT NULL,
  draft_revision INTEGER NOT NULL,
  encrypted_payload JSONB NOT NULL,
  author_id UUID NOT NULL,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (consultation_id, draft_revision)
);

CREATE TABLE IF NOT EXISTS audit_batch_manifests (
  batch_id UUID PRIMARY KEY,
  batch_sequence INTEGER UNIQUE NOT NULL,
  from_sequence INTEGER NOT NULL,
  to_sequence INTEGER NOT NULL,
  event_count INTEGER NOT NULL,
  first_event_hash TEXT NOT NULL,
  last_event_hash TEXT NOT NULL,
  root_hash TEXT NOT NULL,
  signature TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
