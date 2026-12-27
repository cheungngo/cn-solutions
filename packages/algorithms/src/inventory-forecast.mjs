// Sections 9 & 10: Enhanced FEFO Allocation, Ledger Reconciliation & Predictive Stock Replenishment

export function allocateTransactionalFEFO(batches, requiredQuantity, { clinicId = null, referenceDate = '2026-12-27' } = {}) {
  if (!Number.isSafeInteger(requiredQuantity) || requiredQuantity <= 0) {
    throw new Error('Required quantity must be a positive integer.');
  }

  const eligible = batches
    .filter((b) => {
      if (!b) return false;
      if (clinicId && b.clinicId && b.clinicId !== clinicId) return false;
      if (b.recalled || b.quarantined || b.damaged) return false;
      if (b.expiryDate && b.expiryDate <= referenceDate) return false;
      const netAvail = Number(b.quantityAvailable ?? b.available ?? 0) - Number(b.quantityReserved ?? 0);
      return netAvail > 0;
    })
    .sort((a, b) => {
      const expA = a.expiryDate || '9999-12-31';
      const expB = b.expiryDate || '9999-12-31';
      return (
        expA.localeCompare(expB) ||
        String(a.receivedAt || '').localeCompare(String(b.receivedAt || '')) ||
        String(a.id).localeCompare(String(b.id))
      );
    });

  let remaining = requiredQuantity;
  const allocations = [];
  for (const batch of eligible) {
    if (remaining === 0) break;
    const netAvail = Number(batch.quantityAvailable ?? batch.available ?? 0) - Number(batch.quantityReserved ?? 0);
    const take = Math.min(remaining, netAvail);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate || null,
      unitCostCents: Number(batch.unitCostCents || 0),
      quantity: take
    });
    remaining -= take;
  }

  if (remaining > 0) {
    const err = new Error('INSUFFICIENT_STOCK');
    err.code = 'INSUFFICIENT_STOCK';
    throw err;
  }

  return allocations;
}

// Section 9.3: Expected Closing Stock vs Recorded Balance Reconciliation
export function reconcileInventoryLedger(batches, movements) {
  let opening = 0;
  let purchases = 0;
  let returnsIn = 0;
  let transfersIn = 0;
  let dispensing = 0;
  let writeOffs = 0;
  let transfersOut = 0;
  let adjustments = 0;

  for (const m of movements) {
    const q = Number(m.signedQuantity || 0);
    switch (m.movementType) {
      case 'OPENING': opening += q; break;
      case 'PURCHASE': purchases += q; break;
      case 'RETURN': returnsIn += q; break;
      case 'TRANSFER_IN': transfersIn += q; break;
      case 'DISPENSE':
      case 'STOCK_OUT': dispensing += Math.abs(q); break;
      case 'DISPOSAL': writeOffs += Math.abs(q); break;
      case 'TRANSFER_OUT': transfersOut += Math.abs(q); break;
      case 'ADJUSTMENT':
      case 'REVERSAL': adjustments += q; break;
      default: adjustments += q;
    }
  }

  const expectedClosing =
    opening + purchases + returnsIn + transfersIn - dispensing - writeOffs - transfersOut + adjustments;
  const recordedBalance = batches.reduce((sum, b) => sum + Number(b.quantityAvailable || 0), 0);
  const difference = recordedBalance - expectedClosing;

  return {
    recordedBalance,
    expectedClosing,
    difference,
    reconciled: difference === 0,
    breakdown: { opening, purchases, returnsIn, transfersIn, dispensing, writeOffs, transfersOut, adjustments }
  };
}

// Section 10: Deterministic Stock Replenishment Forecasting
export function forecastStockReplenishment({
  item,
  batches = [],
  movements = [],
  leadTimeDays = 7,
  safetyStock = null,
  existingPurchaseOrderQty = 0,
  referenceDate = '2026-12-27'
}) {
  const refMs = new Date(`${referenceDate}T23:59:59Z`).getTime();
  const outflows = movements.filter((m) => Number(m.signedQuantity) < 0);

  const sumWithinDays = (days) => {
    const cutoff = refMs - days * 86400000;
    const total = outflows
      .filter((m) => new Date(m.occurredAt).getTime() >= cutoff)
      .reduce((s, m) => s + Math.abs(Number(m.signedQuantity)), 0);
    return total / days;
  };

  const avg7d = sumWithinDays(7);
  const avg30d = sumWithinDays(30);
  const avg90d = sumWithinDays(90);
  const effectiveDaily = Math.max(avg30d, avg7d * 0.6 + avg90d * 0.4, 0.25);

  const resolvedSafety = safetyStock !== null ? Number(safetyStock) : Number(item.reorderLevel || 15);
  const reorderPoint = Math.ceil(effectiveDaily * leadTimeDays + resolvedSafety);

  const nonExpiredAvailable = batches
    .filter((b) => !b.recalled && !b.quarantined && (!b.expiryDate || b.expiryDate > referenceDate))
    .reduce((s, b) => s + Math.max(0, Number(b.quantityAvailable || 0) - Number(b.quantityReserved || 0)), 0);

  const netProjected = nonExpiredAvailable + Number(existingPurchaseOrderQty || 0);
  const daysRemaining = effectiveDaily > 0 ? Math.floor(nonExpiredAvailable / effectiveDaily) : 999;

  // Quantity expiring before expected consumption
  let expiringBeforeConsumption = 0;
  let cumulativeQty = 0;
  for (const b of [...batches].sort((x, y) => String(x.expiryDate || '9999').localeCompare(String(y.expiryDate || '9999')))) {
    if (!b.expiryDate || b.expiryDate <= referenceDate || b.quantityAvailable <= 0) continue;
    const daysUntilExpiry = Math.max(0, Math.floor((new Date(`${b.expiryDate}T00:00:00Z`).getTime() - refMs) / 86400000));
    const daysToConsumeThisBatch = (cumulativeQty + b.quantityAvailable) / effectiveDaily;
    if (daysToConsumeThisBatch > daysUntilExpiry) {
      const usable = Math.max(0, Math.floor(daysUntilExpiry * effectiveDaily - cumulativeQty));
      expiringBeforeConsumption += Math.max(0, b.quantityAvailable - usable);
    }
    cumulativeQty += b.quantityAvailable;
  }

  const stockoutDate = new Date(refMs + Math.min(3650, daysRemaining) * 86400000).toISOString().slice(0, 10);

  let status = 'NORMAL';
  if (nonExpiredAvailable <= Math.ceil(effectiveDaily * 3) || nonExpiredAvailable === 0) {
    status = 'CRITICAL';
  } else if (netProjected <= reorderPoint) {
    status = 'REORDER';
  } else if (daysRemaining > 90 && nonExpiredAvailable > reorderPoint * 3) {
    status = 'OVERSTOCK';
  }

  return {
    itemId: item.id,
    code: item.code,
    name: item.name,
    available: nonExpiredAvailable,
    avgDaily7d: Number(avg7d.toFixed(2)),
    avgDaily30d: Number(avg30d.toFixed(2)),
    avgDaily90d: Number(avg90d.toFixed(2)),
    leadTimeDays,
    safetyStock: resolvedSafety,
    reorderPoint,
    daysRemaining,
    expiringBeforeConsumption,
    expectedStockoutDate: stockoutDate,
    recommendedOrderQty: status === 'CRITICAL' || status === 'REORDER' ? Math.max(0, reorderPoint * 2 - netProjected) : 0,
    requiresHumanApproval: true,
    status
  };
}
