// Section 22: Reproducible Release Artifact Integrity Manifest & Signature Verifier
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

export function signReleaseArtifacts(secret = process.env.CNS_ARTIFACT_SIGNING_SECRET || 'cns-release-signing-dev-key') {
  const targets = [
    'apps/web/dist/index.html',
    'apps/web/dist/app.js',
    'apps/web/dist/styles.css',
    'apps/api/src/app.mjs',
    'database/prisma/schema.prisma'
  ];
  const entries = {};
  for (const rel of targets) {
    const full = path.join(ROOT, rel);
    if (fs.existsSync(full)) {
      entries[rel] = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
    }
  }
  const signature = crypto.createHmac('sha256', secret).update(JSON.stringify(entries)).digest('hex');
  return { version: '2.0.0', generatedAt: new Date().toISOString(), entries, signature };
}

export function verifyReleaseArtifacts(manifest, secret = process.env.CNS_ARTIFACT_SIGNING_SECRET || 'cns-release-signing-dev-key') {
  const expectedSig = crypto.createHmac('sha256', secret).update(JSON.stringify(manifest.entries)).digest('hex');
  if (expectedSig !== manifest.signature) return { valid: false, reason: 'Invalid manifest signature' };
  for (const [rel, expectedHash] of Object.entries(manifest.entries)) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) return { valid: false, reason: `Missing artifact: ${rel}` };
    const actualHash = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
    if (actualHash !== expectedHash) return { valid: false, reason: `Hash mismatch: ${rel}` };
  }
  return { valid: true };
}
