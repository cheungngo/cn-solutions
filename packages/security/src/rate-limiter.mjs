// Section 19.2: Cost-Weighted Token-Bucket Resource Limiter
export const ENDPOINT_TOKEN_COSTS = Object.freeze({
  LOOKUP: 1,
  PATIENT_SEARCH: 2,
  CLINICAL_HISTORY: 3,
  MONTHLY_REPORT: 10,
  LARGE_EXPORT: 50
});

export class WeightedTokenBucketLimiter {
  constructor({ capacity = 200, refillRatePerSec = 40 } = {}) {
    this.capacity = capacity;
    this.refillRatePerSec = refillRatePerSec;
    this.buckets = new Map();
  }

  consume(subjectKey, cost = 1, nowMs = Date.now()) {
    if (cost <= 0) return { allowed: true, remaining: this.capacity };
    const prev = this.buckets.get(subjectKey) || { tokens: this.capacity, updatedAtMs: nowMs };
    const elapsedSec = Math.max(0, (nowMs - prev.updatedAtMs) / 1000);
    const available = Math.min(this.capacity, prev.tokens + elapsedSec * this.refillRatePerSec);

    if (available < cost) {
      this.buckets.set(subjectKey, { tokens: available, updatedAtMs: nowMs });
      return {
        allowed: false,
        remaining: Math.floor(available),
        retryAfterSeconds: Math.ceil((cost - available) / Math.max(1, this.refillRatePerSec))
      };
    }

    const nextTokens = available - cost;
    this.buckets.set(subjectKey, { tokens: nextTokens, updatedAtMs: nowMs });
    return { allowed: true, remaining: Math.floor(nextTokens) };
  }
}

export function estimateEndpointTokenCost(method, pathname) {
  if (pathname.endsWith('/reports/export') || pathname.includes('export')) return ENDPOINT_TOKEN_COSTS.LARGE_EXPORT;
  if (pathname.endsWith('/reports/generate')) return ENDPOINT_TOKEN_COSTS.MONTHLY_REPORT;
  if (pathname.startsWith('/api/v1/consultations')) return ENDPOINT_TOKEN_COSTS.CLINICAL_HISTORY;
  if (pathname === '/api/v1/patients/search') return ENDPOINT_TOKEN_COSTS.PATIENT_SEARCH;
  return ENDPOINT_TOKEN_COSTS.LOOKUP;
}
