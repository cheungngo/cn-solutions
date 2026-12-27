-- Section 11 & 24: Database-Enforced Immutability & Double-Entry Journal Balance Triggers
CREATE OR REPLACE FUNCTION prevent_immutable_record_mutation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Immutable clinical or financial ledger record cannot be updated or deleted (%).', TG_TABLE_NAME;
END;
$$;

DROP TRIGGER IF EXISTS trg_immutable_consultation_versions ON consultation_versions;
CREATE TRIGGER trg_immutable_consultation_versions
BEFORE UPDATE OR DELETE ON consultation_versions
FOR EACH ROW EXECUTE FUNCTION prevent_immutable_record_mutation();

DROP TRIGGER IF EXISTS trg_immutable_journal_lines ON journal_lines;
CREATE TRIGGER trg_immutable_journal_lines
BEFORE UPDATE OR DELETE ON journal_lines
FOR EACH ROW EXECUTE FUNCTION prevent_immutable_record_mutation();

CREATE OR REPLACE FUNCTION assert_journal_entry_balanced()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  v_debit BIGINT;
  v_credit BIGINT;
BEGIN
  SELECT COALESCE(SUM(debit_cents), 0), COALESCE(SUM(credit_cents), 0)
    INTO v_debit, v_credit
    FROM journal_lines
   WHERE journal_entry_id = NEW.id;
  IF v_debit <= 0 OR v_debit <> v_credit OR v_debit <> NEW.total_debit_cents THEN
    RAISE EXCEPTION 'Unbalanced journal entry %: debits=% credits=%', NEW.id, v_debit, v_credit;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_verify_journal_balance ON journal_entries;
CREATE CONSTRAINT TRIGGER trg_verify_journal_balance
AFTER INSERT ON journal_entries
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_journal_entry_balanced();
