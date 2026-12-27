export function checkFinancialIntegrity(state) {
  const issues = [];
  // INT-007: Posted journal entries must balance (Total Debits == Total Credits)
  for (const je of state.journalEntries || []) {
    const d = (je.lines || []).reduce((s, l) => s + Number(l.debitCents || 0), 0);
    const c = (je.lines || []).reduce((s, l) => s + Number(l.creditCents || 0), 0);
    if (d !== c || d !== Number(je.totalDebitCents)) {
      issues.push({ id: 'INT-007', message: `Unbalanced journal entry ${je.id}: debit=${d}, credit=${c}` });
    }
  }

  // INT-008: Invoice totals must equal allocated financial amounts
  for (const inv of state.invoices || []) {
    if (inv.status === 'VOIDED') continue;
    const lineSum = (inv.items || []).reduce((s, it) => s + Number(it.lineTotalCents || 0), 0);
    const expectedTotal = lineSum - Number(inv.discountCents || 0);
    const expectedOut = expectedTotal - Number(inv.creditCents || 0) - Number(inv.paidCents || 0);
    if (lineSum !== Number(inv.subtotalCents) || expectedTotal !== Number(inv.totalCents) || expectedOut !== Number(inv.outstandingCents)) {
      issues.push({ id: 'INT-008', message: `Invoice ${inv.invoiceNumber} financial allocation mismatch` });
    }
  }

  return issues;
}
