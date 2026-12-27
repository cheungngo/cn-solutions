import { getStockStatus, getClinicBusinessDate } from '../../../../packages/utilities/src/index.mjs';

export async function runInventoryReconciliationAndExpiryScan(store, referenceDate = getClinicBusinessDate()) {
  return store.runInTransaction((state) => {
    const alerts = [];
    for (const clinic of state.clinics) {
      for (const item of state.inventoryItems) {
        if (!item.active) continue;
        const batches = state.stockBatches.filter((b) => b.clinicId === clinic.id && b.inventoryItemId === item.id);
        const available = batches.reduce((s, b) => s + b.quantityAvailable, 0);
        const ledger = state.stockMovements
          .filter((m) => m.clinicId === clinic.id && m.inventoryItemId === item.id)
          .reduce((s, m) => s + m.signedQuantity, 0);
        const status = getStockStatus(available, item.reorderLevel);
        const expiringBatches = batches.filter((b) => b.quantityAvailable > 0 && b.expiryDate && b.expiryDate <= referenceDate);
        if (status !== 'NORMAL' || available !== ledger || expiringBatches.length > 0) {
          alerts.push({
            clinicCode: clinic.code,
            itemCode: item.code,
            itemName: item.name,
            available,
            ledger,
            reconciled: available === ledger,
            status,
            expiredBatchCount: expiringBatches.length
          });
        }
      }
    }
    return { scannedAt: new Date().toISOString(), alerts };
  });
}
