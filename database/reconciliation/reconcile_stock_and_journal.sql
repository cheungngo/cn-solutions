-- Daily Automated Stock & Double-Entry Financial Reconciliation Queries
-- 1. Detect any discrepancy between stock_batches and signed stock_movements
SELECT
  b.clinic_id,
  b.inventory_item_id,
  COALESCE(SUM(b.quantity_available), 0) AS recorded_batch_qty,
  COALESCE(m.ledger_qty, 0) AS expected_movement_qty,
  COALESCE(SUM(b.quantity_available), 0) - COALESCE(m.ledger_qty, 0) AS discrepancy
FROM stock_batches b
FULL OUTER JOIN (
  SELECT clinic_id, inventory_item_id, SUM(signed_quantity) AS ledger_qty
  FROM stock_movements
  GROUP BY clinic_id, inventory_item_id
) m ON b.clinic_id = m.clinic_id AND b.inventory_item_id = m.inventory_item_id
GROUP BY b.clinic_id, b.inventory_item_id, m.ledger_qty
HAVING COALESCE(SUM(b.quantity_available), 0) <> COALESCE(m.ledger_qty, 0);

-- 2. Verify all posted journal entries balance
SELECT
  je.id,
  je.total_debit_cents,
  SUM(jl.debit_cents) AS line_debits,
  SUM(jl.credit_cents) AS line_credits
FROM journal_entries je
LEFT JOIN journal_lines jl ON jl.journal_entry_id = je.id
GROUP BY je.id, je.total_debit_cents
HAVING SUM(jl.debit_cents) <> SUM(jl.credit_cents)
    OR SUM(jl.debit_cents) <> je.total_debit_cents;
