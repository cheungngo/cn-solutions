// Section 8: Immutable Clinical Record Lifecycle & Optimistic Concurrency Helpers
export function assertExpectedVersion(entityName, actualVersion, expectedVersion) {
  if (expectedVersion === undefined || expectedVersion === null) return;
  if (Number(expectedVersion) !== Number(actualVersion)) {
    const err = new Error(`${entityName} version conflict: expected v${expectedVersion}, found v${actualVersion}. Reload before saving.`);
    err.code = 'OPTIMISTIC_LOCK_CONFLICT';
    err.statusCode = 409;
    throw err;
  }
}

export function createImmutableConsultationVersionSnapshot({
  consultationId,
  versionNumber,
  precedingVersionNumber = null,
  draftRevisionUsed = null,
  presentingComplaint = '',
  medicalHistory = '',
  examination = '',
  assessment = '',
  treatmentPlan = '',
  diagnosesSnapshot = [],
  amendmentReason = 'Original finalized record',
  authorId,
  recordedAt = new Date().toISOString()
}) {
  return Object.freeze({
    id: `cv-${consultationId}-v${versionNumber}`,
    consultationId,
    versionNumber,
    precedingVersionNumber,
    draftRevisionUsed,
    presentingComplaint,
    medicalHistory,
    examination,
    assessment,
    treatmentPlan,
    diagnosesSnapshot: Object.freeze([...(diagnosesSnapshot || [])]),
    amendmentReason,
    authorId,
    recordedAt
  });
}
