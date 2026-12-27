// Section 20: Secure Document, File & Spreadsheet Export Handling
import crypto from 'node:crypto';

const FORMULA_TRIGGERS = new Set(['=', '+', '-', '@', '\t', '\r']);
const ALLOWED_UPLOAD_MIMES = new Set(['application/pdf', 'image/png', 'image/jpeg']);

// Neutralize CSV / Excel formula injection on untrusted text cells while keeping plain numbers intact
export function sanitizeSpreadsheetCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  const str = String(value);
  if (!str) return '';
  if (/^-?\d+(\.\d+)?$/.test(str)) return str; // Safe numeric string (e.g. -100.00)
  if (FORMULA_TRIGGERS.has(str[0])) {
    return `'${str}`;
  }
  return str;
}

export function serializeSafeCsv(columns, rows, allowedColumnIndices = null) {
  const idxs = allowedColumnIndices || columns.map((_, i) => i);
  const encodeRow = (cells) =>
    idxs
      .map((i) => `"${sanitizeSpreadsheetCell(cells[i]).replace(/"/g, '""')}"`)
      .join(',');

  return '\uFEFF' + [encodeRow(columns), ...rows.map(encodeRow)].join('\n');
}

// Generate opaque random storage key with zero patient PII in path
export function generateOpaqueStorageKey(prefix = 'doc') {
  return `${prefix}/${crypto.randomUUID().replace(/-/g, '')}.enc`;
}

export function validateAttachmentUpload({ filename, mimeType, contentBuffer, maxBytes = 5 * 1024 * 1024 }) {
  if (!ALLOWED_UPLOAD_MIMES.has(mimeType)) {
    throw new Error(`Disallowed attachment MIME type: ${mimeType}`);
  }
  const buf = Buffer.isBuffer(contentBuffer) ? contentBuffer : Buffer.from(String(contentBuffer || ''));
  if (buf.length === 0 || buf.length > maxBytes) {
    throw new Error(`Attachment size must be between 1 and ${maxBytes} bytes.`);
  }
  // Screen for executable PE / ELF / script signatures
  const head = buf.subarray(0, 16).toString('latin1');
  if (head.startsWith('MZ') || head.startsWith('\x7fELF') || head.includes('<script')) {
    throw new Error('Attachment rejected by malware/executable signature screen.');
  }
  return { safe: true, byteLength: buf.length, storageKey: generateOpaqueStorageKey('att') };
}
