-- Atomic patient code allocation (never counts rows)
CREATE OR REPLACE FUNCTION allocate_next_patient_number(p_org_id UUID)
RETURNS BIGINT LANGUAGE sql AS $$
  INSERT INTO patient_code_sequences (organization_id, last_number)
  VALUES (p_org_id, 1)
  ON CONFLICT (organization_id)
  DO UPDATE SET last_number = patient_code_sequences.last_number + 1
  RETURNING last_number;
$$;

-- Atomic clinic-local daily queue number allocation
CREATE OR REPLACE FUNCTION allocate_next_queue_number(p_clinic_id UUID, p_business_date DATE)
RETURNS INTEGER LANGUAGE sql AS $$
  INSERT INTO queue_counters (clinic_id, business_date, last_number)
  VALUES (p_clinic_id, p_business_date, 1)
  ON CONFLICT (clinic_id, business_date)
  DO UPDATE SET last_number = queue_counters.last_number + 1
  RETURNING last_number;
$$;

-- Atomic non-negative batch stock deduction
CREATE OR REPLACE FUNCTION deduct_stock_batch(p_batch_id UUID, p_clinic_id UUID, p_qty INTEGER)
RETURNS TABLE(id UUID, quantity_available INTEGER) LANGUAGE sql AS $$
  UPDATE stock_batches
  SET quantity_available = quantity_available - p_qty
  WHERE stock_batches.id = p_batch_id
    AND stock_batches.clinic_id = p_clinic_id
    AND p_qty > 0
    AND stock_batches.quantity_available >= p_qty
  RETURNING stock_batches.id, stock_batches.quantity_available;
$$;
