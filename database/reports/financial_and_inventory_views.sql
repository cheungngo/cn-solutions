-- CN Solutions Canonical Financial & Inventory Reconciliation Views
-- Accounting Policy:
--   1. Revenue Summary / Detailed Revenue: Recognized on issued non-voided invoices by clinic-local issue date.
--   2. Transaction Summary / Detailed Transactions: Recognized on confirmed payments less refunds by clinic-local payment date.
--   3. Inventory Stock Balance: Reconciled strictly against SUM(signed_quantity) in stock_movements.

CREATE OR REPLACE VIEW v_inventory_ledger_reconciliation AS
SELECT
  clinic_id,
  inventory_item_id,
  SUM(signed_quantity) AS ledger_quantity
FROM stock_movements
GROUP BY clinic_id, inventory_item_id;
