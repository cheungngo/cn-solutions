import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'locales', name), 'utf8'));
}

export const LOCALES = Object.freeze({
  'zh-Hant': loadJson('zh-Hant.json'),
  'zh-Hans': loadJson('zh-Hans.json'),
  en: loadJson('en.json')
});

export function translate(locale, keyPath) {
  const dict = LOCALES[locale] || LOCALES['zh-Hant'];
  const parts = String(keyPath).split('.');
  let cur = dict;
  for (const p of parts) {
    cur = cur?.[p];
    if (cur === undefined) break;
  }
  if (typeof cur === 'string' || Array.isArray(cur)) return cur;
  // Fallback to en
  let fallback = LOCALES.en;
  for (const p of parts) fallback = fallback?.[p];
  return typeof fallback === 'string' || Array.isArray(fallback) ? fallback : keyPath;
}
