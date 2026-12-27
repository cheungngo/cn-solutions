// Section 22: Software Bill of Materials (CycloneDX 1.5 Compatible)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

export function generateCycloneDxSbom() {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const workspaceDirs = ['apps', 'packages'];
  const components = [];

  for (const dir of workspaceDirs) {
    const base = path.join(ROOT, dir);
    if (!fs.existsSync(base)) continue;
    for (const sub of fs.readdirSync(base).sort()) {
      const pkgFile = path.join(base, sub, 'package.json');
      if (fs.existsSync(pkgFile)) {
        const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
        const hash = crypto.createHash('sha256').update(fs.readFileSync(pkgFile)).digest('hex');
        components.push({
          type: 'library',
          name: pkg.name,
          version: pkg.version || '2.0.0',
          purl: `pkg:npm/${encodeURIComponent(pkg.name)}@${pkg.version || '2.0.0'}`,
          hashes: [{ alg: 'SHA-256', content: hash }]
        });
      }
    }
  }

  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    serialNumber: `urn:uuid:${crypto.randomUUID()}`,
    version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      component: {
        type: 'application',
        name: rootPkg.name,
        version: rootPkg.version
      },
      tools: [{ vendor: 'CN Solutions', name: 'cns-sbom-generator', version: '2.0.0' }]
    },
    components
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sbom = generateCycloneDxSbom();
  console.log(JSON.stringify(sbom, null, 2));
}
