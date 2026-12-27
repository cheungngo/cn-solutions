import { checkClinicalIntegrity } from './clinical-integrity.mjs';
import { checkInventoryIntegrity } from './inventory-integrity.mjs';
import { checkFinancialIntegrity } from './financial-integrity.mjs';
import { checkAppointmentIntegrity } from './appointment-integrity.mjs';
import { checkAuditIntegrity } from './audit-integrity.mjs';
import { checkDocumentAndOutboxIntegrity } from './document-integrity.mjs';

export const INVARIANT_CATALOG = Object.freeze([
  'INT-001', 'INT-002', 'INT-003', 'INT-004', 'INT-005',
  'INT-006', 'INT-007', 'INT-008', 'INT-009', 'INT-010',
  'INT-011', 'INT-012', 'INT-013', 'INT-014', 'INT-015'
]);

export function runFullIntegritySuite(state) {
  const issues = [
    ...checkClinicalIntegrity(state),
    ...checkInventoryIntegrity(state),
    ...checkFinancialIntegrity(state),
    ...checkAppointmentIntegrity(state),
    ...checkAuditIntegrity(state),
    ...checkDocumentAndOutboxIntegrity(state)
  ];

  const byInvariant = {};
  for (const id of INVARIANT_CATALOG) {
    byInvariant[id] = issues.filter((x) => x.id === id).length === 0 ? 'PASS' : 'FAIL';
  }

  return {
    checkedAt: new Date().toISOString(),
    healthy: issues.length === 0,
    totalInvariants: INVARIANT_CATALOG.length,
    passedInvariants: Object.values(byInvariant).filter((v) => v === 'PASS').length,
    invariantStatus: byInvariant,
    issues
  };
}

export {
  checkClinicalIntegrity,
  checkInventoryIntegrity,
  checkFinancialIntegrity,
  checkAppointmentIntegrity,
  checkAuditIntegrity,
  checkDocumentAndOutboxIntegrity
};
