import { reconcileInventoryLedger } from '../../algorithms/src/inventory-forecast.mjs';

export function checkInventoryIntegrity(state) {
  const issues = [];
  // INT-004: Inventory balances must not be negative
  for (const b of state.stockBatches || []) {
    if (Number(b.quantityAvailable) < 0) {
      issues.push({ id: 'INT-004', message: `Negative batch stock on ${b.batchNumber}: ${b.quantityAvailable}` });
    }
  }

  // INT-005: Stock movements must reconcile with balances
  for (const clinic of state.clinics || []) {
    for (const item of state.inventoryItems || []) {
      const batches = (state.stockBatches || []).filter((b) => b.clinicId === clinic.id && b.inventoryItemId === item.id);
      const movements = (state.stockMovements || []).filter((m) => m.clinicId === clinic.id && m.inventoryItemId === item.id);
      const rec = reconcileInventoryLedger(batches, movements);
      if (!rec.reconciled) {
        issues.push({ id: 'INT-005', message: `Stock mismatch for ${item.code} at ${clinic.code}: diff=${rec.difference}` });
      }

      // INT-006: Dangerous-drug movements must reconcile with controlled-drug register
      if (item.drugDetails?.dangerousDrug) {
        const ddEntries = (state.controlledDrugEntries || []).filter((e) => e.clinicId === clinic.id && e.inventoryItemId === item.id);
        const ddSum = ddEntries.reduce((s, e) => s + Number(e.signedQuantity || 0), 0);
        if (ddSum !== rec.recordedBalance) {
          issues.push({ id: 'INT-006', message: `Dangerous drug register mismatch for ${item.code} at ${clinic.code}: ${ddSum} vs ${rec.recordedBalance}` });
        }
      }
    }
  }

  return issues;
}
