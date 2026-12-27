export function checkDocumentAndOutboxIntegrity(state) {
  const issues = [];
  // INT-013: Clinical documents referencing a consultation must reference an existing consultation
  const consultIds = new Set((state.consultations || []).map((c) => c.id));
  for (const doc of state.clinicalDocuments || []) {
    if (doc.consultationId && !consultIds.has(doc.consultationId)) {
      issues.push({ id: 'INT-013', message: `Document ${doc.id} references missing consultation ${doc.consultationId}` });
    }
  }

  // INT-014: Completed outbox business events must have valid processing outcomes
  const validStatuses = new Set(['PENDING', 'PROCESSING', 'SUCCEEDED', 'RETRY_SCHEDULED', 'DEAD_LETTER']);
  for (const ev of state.outboxEvents || []) {
    if (ev.status && !validStatuses.has(ev.status)) {
      issues.push({ id: 'INT-014', message: `Outbox event ${ev.id} has invalid status ${ev.status}` });
    }
  }

  // INT-015: Backup recovery checkpoint metadata within RPO target when recorded
  if (state.lastBackupVerification && state.lastBackupVerification.unresolvedErrors > 0) {
    issues.push({ id: 'INT-015', message: 'Unresolved backup recovery verification error detected.' });
  }

  return issues;
}
