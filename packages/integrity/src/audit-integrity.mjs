import { verifyAuditChainAndManifests } from '../../audit/src/index.mjs';

export function checkAuditIntegrity(state) {
  const issues = [];
  // INT-011: Consequential transactions must have audit records
  if ((state.auditLogs || []).length === 0) {
    issues.push({ id: 'INT-011', message: 'Audit log is empty.' });
  }
  // INT-012: Completed audit chain & manifests must pass cryptographic verification
  const sequenced = (state.auditLogs || []).filter((e) => e.eventSequence !== undefined);
  if (sequenced.length > 0) {
    const check = verifyAuditChainAndManifests(sequenced, state.auditManifests || []);
    if (!check.valid) {
      for (const d of check.discrepancies) {
        issues.push({ id: 'INT-012', message: d });
      }
    }
  }
  return issues;
}
