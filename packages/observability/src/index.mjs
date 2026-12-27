// Section 23: Operational Telemetry & Robust Median / MAD Anomaly Detection Engine
// Robust Score = 0.6745 * (CurrentValue - Median) / max(MAD, MinimumDispersion)

export function computeMedian(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  const sorted = [...values].map(Number).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeMad(values, precomputedMedian = null) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  const med = precomputedMedian !== null ? precomputedMedian : computeMedian(values);
  const absDevs = values.map((v) => Math.abs(Number(v) - med));
  return computeMedian(absDevs);
}

export function calculateRobustAnomalyScore(currentValue, historicalObservations, { minimumDispersion = 1.0, minVolume = 3 } = {}) {
  if (!Array.isArray(historicalObservations) || historicalObservations.length < 3) {
    return { score: 0, median: currentValue, mad: 0, classification: 'INSUFFICIENT_BASELINE', observationOnly: true };
  }
  const median = computeMedian(historicalObservations);
  const mad = computeMad(historicalObservations, median);
  const denominator = Math.max(mad, minimumDispersion);
  const rawScore = (0.6745 * (Number(currentValue) - median)) / denominator;
  const score = Number(rawScore.toFixed(4));

  let classification = 'NORMAL';
  if (Number(currentValue) >= minVolume) {
    if (Math.abs(score) >= 5.0) classification = 'HIGH_ANOMALY_ADVISORY';
    else if (Math.abs(score) >= 3.5) classification = 'ELEVATED_DEVIATION';
  }

  return {
    currentValue: Number(currentValue),
    median: Number(median.toFixed(2)),
    mad: Number(mad.toFixed(2)),
    score,
    classification,
    // Section 23.2: Observation-only advisory; never auto-interrupts an active clinical consultation
    observationOnly: true
  };
}

export class OperationalAnomalyMonitor {
  constructor() {
    this.baselines = new Map([
      ['medical_record_retrievals', [14, 16, 15, 18, 13, 17, 15]],
      ['report_exports', [1, 2, 1, 0, 2, 1, 1]],
      ['medical_amendments', [0, 1, 1, 0, 2, 1, 1]],
      ['inventory_adjustments', [0, 1, 0, 1, 0, 0, 1]],
      ['financial_reversals', [0, 1, 0, 0, 1, 0, 1]],
      ['failed_worker_jobs', [0, 0, 1, 0, 0, 0, 0]]
    ]);
    this.counters = new Map();
  }

  increment(metricName, delta = 1) {
    this.counters.set(metricName, (this.counters.get(metricName) || 0) + delta);
  }

  evaluateCurrentWindow() {
    const findings = [];
    for (const [metric, history] of this.baselines.entries()) {
      const current = this.counters.get(metric) || 0;
      const evaluation = calculateRobustAnomalyScore(current, history, { minimumDispersion: 1.0, minVolume: 4 });
      findings.push({ metric, ...evaluation });
    }
    return {
      evaluatedAt: new Date().toISOString(),
      mode: 'OBSERVATION_ONLY',
      findings,
      alerts: findings.filter((f) => f.classification !== 'NORMAL' && f.classification !== 'INSUFFICIENT_BASELINE')
    };
  }
}
