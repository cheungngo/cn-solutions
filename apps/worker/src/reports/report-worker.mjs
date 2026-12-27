export async function verifyFinancialReconciliation(store) {
  return store.read((state) => {
    const discrepancies = [];
    for (const inv of state.invoices) {
      if (inv.status === 'VOIDED' || inv.status === 'DRAFT') continue;
      const lineSum = inv.items.reduce((s, i) => s + Number(i.lineTotalCents), 0);
      const expectedOutstanding = inv.totalCents - inv.creditCents - inv.paidCents;
      if (lineSum !== inv.subtotalCents || expectedOutstanding !== inv.outstandingCents) {
        discrepancies.push(inv.invoiceNumber);
      }
    }
    return { reconciled: discrepancies.length === 0, discrepancies };
  });
}
