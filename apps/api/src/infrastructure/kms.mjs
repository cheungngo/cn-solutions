import { EnvelopeKeyManager } from '../../../../packages/security/src/envelope-encryption.mjs';

export function createApiKms() {
  return new EnvelopeKeyManager();
}
