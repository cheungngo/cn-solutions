import crypto from 'node:crypto';
import {
  StructuredSecurityLogger,
  WeightedTokenBucketLimiter,
  estimateEndpointTokenCost
} from '../../../../packages/security/src/index.mjs';
import { HttpError } from '../common/errors.mjs';

export const SECURITY_RESPONSE_HEADERS = Object.freeze({
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  'Pragma': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none';"
});

export function createSecurityMiddleware({ capacity = 300, refillRatePerSec = 60 } = {}) {
  const logger = new StructuredSecurityLogger();
  const limiter = new WeightedTokenBucketLimiter({ capacity, refillRatePerSec });

  function enforceRateLimitAndHeaders(req, pathname, subjectKey) {
    const requestId = req.headers['x-request-id'] || crypto.randomUUID();
    const method = req.method || 'GET';

    // Validate Content-Type on requests carrying JSON bodies
    const contentLength = Number(req.headers['content-length'] || 0);
    if (['POST', 'PATCH', 'PUT'].includes(method) && contentLength > 0) {
      const ct = String(req.headers['content-type'] || '').toLowerCase();
      if (ct && !ct.includes('application/json')) {
        throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'API requests with a body must use Content-Type: application/json.');
      }
    }

    const tokenCost = pathname.startsWith('/api/v1/') ? estimateEndpointTokenCost(method, pathname) : 0;
    if (tokenCost > 0) {
      const check = limiter.consume(subjectKey || req.socket?.remoteAddress || 'local', tokenCost);
      if (!check.allowed) {
        const err = new HttpError(429, 'RATE_LIMIT_EXCEEDED', 'API resource budget exceeded; retry shortly.');
        err.retryAfterSeconds = check.retryAfterSeconds;
        throw err;
      }
    }

    return { requestId, tokenCost };
  }

  return { logger, limiter, enforceRateLimitAndHeaders };
}
