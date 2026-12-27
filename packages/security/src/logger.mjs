// Section 16.2: Allowlisted Structured Logger with Prohibited Clinical/PII Redaction
const ALLOWED_TOP_KEYS = new Set([
  'timestamp', 'level', 'event', 'requestId', 'clinicId', 'actorId',
  'method', 'path', 'statusCode', 'durationMs', 'resourceType', 'resourceId',
  'outcome', 'tokenCost', 'anomalyScore', 'invariantId'
]);

const PROHIBITED_SUBSTRINGS = [
  'password', 'secret', 'token', 'kek', 'dek', 'documentnumber', 'hkid',
  'presentingcomplaint', 'medicalhistory', 'examination', 'assessment',
  'treatmentplan', 'diagnosis', 'prescription', 'allerg', 'attachment', 'htmlbody'
];

export class StructuredSecurityLogger {
  constructor({ sink = [] } = {}) {
    this.entries = sink;
  }

  log(level, event, rawFields = {}) {
    const safe = {
      timestamp: new Date().toISOString(),
      level,
      event: String(event)
    };

    for (const [k, v] of Object.entries(rawFields || {})) {
      const lower = k.toLowerCase();
      if (PROHIBITED_SUBSTRINGS.some((p) => lower.includes(p))) {
        continue; // Strictly dropped
      }
      if (!ALLOWED_TOP_KEYS.has(k)) {
        continue; // Strict allowlist
      }
      if (v !== null && typeof v === 'object') {
        continue; // Never dump arbitrary nested request/query objects
      }
      safe[k] = v;
    }

    this.entries.push(safe);
    if (this.entries.length > 5000) this.entries.shift();
    return safe;
  }
}
