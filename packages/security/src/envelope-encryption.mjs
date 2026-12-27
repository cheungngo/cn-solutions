// Section 15.2: Managed Key Lifecycle & Envelope Encryption (KEK -> Wrapped DEK -> AES-256-GCM Ciphertext)
import crypto from 'node:crypto';

export class EnvelopeKeyManager {
  constructor(initialKekHex = process.env.CNS_KEK_HEX || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef') {
    this.keks = new Map();
    this.activeKekVersion = 1;
    this.keks.set(1, Buffer.from(String(initialKekHex).padEnd(64, '0').slice(0, 64), 'hex'));
  }

  rotateKek(newKekHex = crypto.randomBytes(32).toString('hex')) {
    const nextVersion = this.activeKekVersion + 1;
    this.keks.set(nextVersion, Buffer.from(String(newKekHex).padEnd(64, '0').slice(0, 64), 'hex'));
    this.activeKekVersion = nextVersion;
    return nextVersion;
  }

  _wrapDek(dekBuf, kekVersion = this.activeKekVersion) {
    const kek = this.keks.get(kekVersion);
    if (!kek) throw new Error(`Missing KEK version ${kekVersion}`);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', kek, iv);
    const wrapped = Buffer.concat([cipher.update(dekBuf), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}.${tag.toString('hex')}.${wrapped.toString('hex')}`;
  }

  _unwrapDek(wrappedStr, kekVersion) {
    const kek = this.keks.get(Number(kekVersion));
    if (!kek) throw new Error(`Historical KEK version ${kekVersion} unavailable for decryption.`);
    const [ivHex, tagHex, encHex] = String(wrappedStr).split('.');
    const decipher = crypto.createDecipheriv('aes-256-gcm', kek, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return Buffer.concat([decipher.update(Buffer.from(encHex, 'hex')), decipher.final()]);
  }

  encryptEnvelope(plaintext, classification = 'L4_HIGHLY_SENSITIVE_CLINICAL', aadContext = '') {
    if (plaintext === null || plaintext === undefined || plaintext === '') return null;
    const dek = crypto.randomBytes(32);
    const kekVersion = this.activeKekVersion;
    const wrappedDek = this._wrapDek(dek, kekVersion);

    const dataIv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', dek, dataIv);
    if (aadContext) cipher.setAAD(Buffer.from(String(aadContext), 'utf8'));
    const ct = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    dek.fill(0);

    return {
      alg: 'AES-256-GCM-ENVELOPE',
      kekVersion,
      classification,
      wrappedDek,
      iv: dataIv.toString('hex'),
      tag: tag.toString('hex'),
      ciphertext: ct.toString('hex'),
      encryptedAt: new Date().toISOString()
    };
  }

  decryptEnvelope(envelope, aadContext = '') {
    if (!envelope) return '';
    if (typeof envelope === 'string') return envelope;
    const dek = this._unwrapDek(envelope.wrappedDek, envelope.kekVersion);
    try {
      const decipher = crypto.createDecipheriv('aes-256-gcm', dek, Buffer.from(envelope.iv, 'hex'));
      if (aadContext) decipher.setAAD(Buffer.from(String(aadContext), 'utf8'));
      decipher.setAuthTag(Buffer.from(envelope.tag, 'hex'));
      const pt = Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext, 'hex')), decipher.final()]);
      return pt.toString('utf8');
    } finally {
      dek.fill(0);
    }
  }

  rewrapEnvelopeToActiveKek(envelope) {
    if (!envelope || envelope.kekVersion === this.activeKekVersion) return envelope;
    const dek = this._unwrapDek(envelope.wrappedDek, envelope.kekVersion);
    try {
      const wrappedDek = this._wrapDek(dek, this.activeKekVersion);
      return { ...envelope, kekVersion: this.activeKekVersion, wrappedDek };
    } finally {
      dek.fill(0);
    }
  }
}
