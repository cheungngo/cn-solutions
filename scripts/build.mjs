import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WEB_SRC = path.join(ROOT, 'apps/web/src');
const WEB_DIST = path.join(ROOT, 'apps/web/dist');

fs.mkdirSync(WEB_DIST, { recursive: true });

const locales = {
  'zh-Hant': JSON.parse(fs.readFileSync(path.join(WEB_SRC, 'locales/zh-Hant.json'), 'utf8')),
  'zh-Hans': JSON.parse(fs.readFileSync(path.join(WEB_SRC, 'locales/zh-Hans.json'), 'utf8')),
  en: JSON.parse(fs.readFileSync(path.join(WEB_SRC, 'locales/en.json'), 'utf8'))
};

const css = fs.readFileSync(path.join(WEB_SRC, 'styles/main.css'), 'utf8');

function stripImportsExports(code) {
  return code
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(const|function|class)\s+/gm, '$1 ')
    .replace(/^export\s+\{[^}]*\};?\s*$/gm, '');
}

const orderedModules = [
  'config/modules.mjs',
  'router/routes.mjs',
  'composables/useShortcuts.mjs',
  'composables/usePatientContext.mjs',
  'stores/clinicContext.mjs',
  'services/api.mjs',
  'App.mjs',
  'main.mjs'
];

const jsParts = [
  '/* CN Solutions Clinic Management System v2.0.0 — Standalone SPA Bundle */',
  '(function () {',
  '  "use strict";',
  `  window.__CNS_LOCALES__ = ${JSON.stringify(locales)};`
];

for (const rel of orderedModules) {
  const src = fs.readFileSync(path.join(WEB_SRC, rel), 'utf8');
  jsParts.push(`  // --- Module: ${rel} ---`);
  jsParts.push(stripImportsExports(src));
}
jsParts.push('})();');

const bundledJs = jsParts.join('\n') + '\n';

fs.writeFileSync(path.join(WEB_DIST, 'styles.css'), css, 'utf8');
fs.writeFileSync(path.join(WEB_DIST, 'app.js'), bundledJs, 'utf8');

const indexHtml = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CN Solutions — Clinic Management System</title>
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <div id="app"></div>
  <script src="/app.js"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(WEB_DIST, 'index.html'), indexHtml, 'utf8');
console.log('Built CN Solutions web bundle into', WEB_DIST);
