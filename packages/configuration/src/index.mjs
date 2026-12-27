export class ConfigurationError extends Error {
  constructor(message, issues = []) {
    super(message);
    this.name = 'ConfigurationError';
    this.issues = issues;
  }
}

export function loadAndValidateConfig(env = process.env) {
  const mode = env.CNS_ENV || 'development';
  const isProduction = mode === 'production';
  const allowDemoFixtures = env.CNS_ALLOW_DEMO_FIXTURES === 'true' || (!isProduction && env.CNS_ALLOW_DEMO_FIXTURES !== 'false');
  const issues = [];

  const port = Number(env.CNS_PORT || 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    issues.push('CNS_PORT must be an integer between 0 and 65535.');
  }

  if (isProduction) {
    if (!env.DATABASE_URL || !String(env.DATABASE_URL).startsWith('postgresql://')) {
      issues.push('Production requires an authoritative PostgreSQL DATABASE_URL.');
    }
    if (!env.CNS_KEK_HEX || String(env.CNS_KEK_HEX).length < 64 || /^0123456789abcdef/i.test(env.CNS_KEK_HEX)) {
      issues.push('Production requires a strong 256-bit (64-hex-char) non-default CNS_KEK_HEX master key.');
    }
    if (!env.CNS_AUDIT_SIGNING_SECRET || String(env.CNS_AUDIT_SIGNING_SECRET).length < 32) {
      issues.push('Production requires CNS_AUDIT_SIGNING_SECRET (>= 32 chars) for tamper-evident audit manifests.');
    }
    if (env.CNS_ALLOW_DEMO_FIXTURES === 'true') {
      issues.push('Synthetic demo fixtures (CNS_ALLOW_DEMO_FIXTURES=true) are prohibited in production builds.');
    }
    if (env.CNS_COOKIE_SECURE === 'false') {
      issues.push('Production requires secure HTTPS cookies (CNS_COOKIE_SECURE=true).');
    }
  }

  if (issues.length > 0) {
    throw new ConfigurationError(`Invalid CN Solutions configuration (${mode}): ${issues.join(' ')}`, issues);
  }

  return Object.freeze({
    mode,
    isProduction,
    allowDemoFixtures,
    host: env.CNS_HOST || '127.0.0.1',
    port,
    timezone: env.CNS_DEFAULT_TIMEZONE || 'Asia/Hong_Kong',
    currency: env.CNS_DEFAULT_CURRENCY || 'HKD',
    maxPayloadBytes: Number(env.CNS_MAX_PAYLOAD_BYTES || 1024 * 1024),
    requestTimeoutMs: Number(env.CNS_REQUEST_TIMEOUT_MS || 15000),
    rateLimitCapacity: Number(env.CNS_RATE_LIMIT_CAPACITY || 200),
    rateLimitRefillPerSec: Number(env.CNS_RATE_LIMIT_REFILL_PER_SEC || 40)
  });
}
