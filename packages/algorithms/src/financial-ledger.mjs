// Section 11: Double-Entry Accounting Ledger & Largest-Remainder Monetary Allocation
import crypto from 'node:crypto';

export const FINANCIAL_ACCOUNTS = Object.freeze({
  CASH_ON_HAND: { code: '1010', name: 'Cash on Hand', type: 'ASSET' },
  CARD_CLEARING: { code: '1020', name: 'Card / POS Clearing', type: 'ASSET' },
  ALIPAY_CLEARING: { code: '1030', name: 'Alipay Clearing', type: 'ASSET' },
  ACCOUNTS_RECEIVABLE: { code: '1100', name: 'Accounts Receivable', type: 'ASSET' },
  INVENTORY_ASSET: { code: '1300', name: 'Pharmacy & Warehouse Inventory', type: 'ASSET' },
  ACCOUNTS_PAYABLE: { code: '2100', name: 'Accounts Payable', type: 'LIABILITY' },
  CONSULTATION_REVENUE: { code: '4010', name: 'Consultation Revenue', type: 'REVENUE' },
  MEDICATION_REVENUE: { code: '4020', name: 'Medication Revenue', type: 'REVENUE' },
  LABORATORY_REVENUE: { code: '4030', name: 'Laboratory Revenue', type: 'REVENUE' },
  DISCOUNT_CONTRA: { code: '4900', name: 'Sales Discounts & Credits', type: 'CONTRA_REVENUE' },
  OPERATING_EXPENSE: { code: '5100', name: 'Clinic Operating Expenses', type: 'EXPENSE' }
});

export function createBalancedJournalEntry({ clinicId, referenceType, referenceId, description, lines, actorId, reversalsEntryId = null, occurredAt = new Date().toISOString() }) {
  if (!Array.isArray(lines) || lines.length < 2) {
    throw new Error('Double-entry journal requires at least 2 lines.');
  }

  let totalDebitCents = 0n;
  let totalCreditCents = 0n;

  const normalizedLines = lines.map((line, index) => {
    const debit = BigInt(line.debitCents || 0);
    const credit = BigInt(line.creditCents || 0);
    if (debit < 0n || credit < 0n || (debit === 0n && credit === 0n) || (debit > 0n && credit > 0n)) {
      throw new Error(`Invalid journal line at index ${index}: each line must have either positive debit or positive credit.`);
    }
    totalDebitCents += debit;
    totalCreditCents += credit;
    return {
      id: crypto.randomUUID(),
      lineNumber: index + 1,
      accountCode: line.accountCode,
      accountName: line.accountName || line.accountCode,
      debitCents: Number(debit),
      creditCents: Number(credit),
      memo: line.memo || ''
    };
  });

  if (totalDebitCents !== totalCreditCents) {
    const err = new Error(`Unbalanced journal entry rejected: debits (${totalDebitCents}) !== credits (${totalCreditCents})`);
    err.code = 'UNBALANCED_JOURNAL_ENTRY';
    throw err;
  }

  return Object.freeze({
    id: crypto.randomUUID(),
    clinicId,
    referenceType,
    referenceId,
    reversalsEntryId,
    description,
    totalDebitCents: Number(totalDebitCents),
    totalCreditCents: Number(totalCreditCents),
    lines: normalizedLines,
    actorId,
    occurredAt
  });
}

// Section 11.2: Non-destructive reversal entry
export function createReversalJournalEntry(originalEntry, { reason, actorId, occurredAt = new Date().toISOString() }) {
  const reversedLines = originalEntry.lines.map((l) => ({
    accountCode: l.accountCode,
    accountName: l.accountName,
    debitCents: l.creditCents,
    creditCents: l.debitCents,
    memo: `Reversal: ${reason}`
  }));
  return createBalancedJournalEntry({
    clinicId: originalEntry.clinicId,
    referenceType: `${originalEntry.referenceType}_REVERSAL`,
    referenceId: originalEntry.referenceId,
    reversalsEntryId: originalEntry.id,
    description: `Reversal of ${originalEntry.id}: ${reason}`,
    lines: reversedLines,
    actorId,
    occurredAt
  });
}

// Section 11.3: Deterministic Largest-Remainder allocation so rounded line shares always equal exact totalCents
export function allocateLargestRemainder(totalCentsToAllocate, weights) {
  const total = BigInt(totalCentsToAllocate);
  if (total < 0n) throw new Error('Allocation total must be non-negative.');
  if (!Array.isArray(weights) || weights.length === 0) return [];

  const bigWeights = weights.map((w) => BigInt(Math.max(0, Number(w))));
  const weightSum = bigWeights.reduce((a, b) => a + b, 0n);
  if (weightSum === 0n) {
    const out = new Array(weights.length).fill(0);
    if (out.length > 0) out[0] = Number(total);
    return out;
  }

  const floors = [];
  const remainders = [];
  let allocated = 0n;

  for (let i = 0; i < bigWeights.length; i++) {
    const num = total * bigWeights[i];
    const q = num / weightSum;
    const r = num % weightSum;
    floors.push(q);
    remainders.push({ index: i, remainder: r });
    allocated += q;
  }

  let leftover = Number(total - allocated);
  // Deterministic tie-breaker: largest remainder first, then lowest index
  remainders.sort((a, b) => (b.remainder > a.remainder ? 1 : b.remainder < a.remainder ? -1 : a.index - b.index));
  for (let k = 0; k < leftover; k++) {
    floors[remainders[k].index] += 1n;
  }

  return floors.map((x) => Number(x));
}
