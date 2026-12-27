import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPORT_CATALOG } from '../../packages/utilities/src/index.mjs';
import { PERMISSION_TREE, ROLE_TEMPLATES } from '../../packages/permissions/src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

// Verify all 25 unified reports have valid codes, permissions, and trilingual titles (25 tests)
for (const rep of REPORT_CATALOG) {
  test(`CATALOG-REPORT ${rep.code} (${rep.key}) has complete trilingual titles & permission guard`, () => {
    assert.ok(rep.code && rep.key);
    assert.ok(rep.nameZh && rep.nameZhHans && rep.nameEn);
    assert.ok(rep.permission.startsWith('reports.'));
    assert.ok(rep.scopes.length >= 1 && rep.periods.length >= 1);
  });
}

// Verify all 10 permission tree groups & 6 role templates (16 tests)
for (const node of PERMISSION_TREE) {
  test(`CATALOG-PERM-TREE '${node.node}' (${node.labelEn}) defines scoped permissions`, () => {
    assert.ok(node.permissions.length >= 1);
  });
}

for (const [roleName, perms] of Object.entries(ROLE_TEMPLATES)) {
  test(`CATALOG-ROLE '${roleName}' template enforces least-privilege medical-record rules`, () => {
    assert.ok(perms.length >= 4);
    if (['Admin', 'Receptionist', 'Pharmacist', 'Accountant'].includes(roleName)) {
      assert.equal(perms.includes('consultations.finalize'), false);
    }
  });
}

// Verify required v2 SQL & Prisma database artifacts exist and define critical constraints (5 tests)
const dbFiles = [
  ['database/prisma/schema.prisma', 'model JournalEntry'],
  ['database/prisma/migrations/0001_init/migration.sql', 'prevent_doctor_overlap'],
  ['database/migrations/0002_v2_integrity_journal_outbox.sql', 'single_sided_journal_line'],
  ['database/indexes/candidate_indexes.sql', 'idx_stock_batches_fefo'],
  ['database/constraints/critical_invariants.sql', 'assert_journal_entry_balanced']
];
for (const [rel, marker] of dbFiles) {
  test(`DB-ARTIFACT ${rel} defines '${marker}'`, () => {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(content.includes(marker));
  });
}
