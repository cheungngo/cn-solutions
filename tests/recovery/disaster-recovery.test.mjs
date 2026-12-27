import test from 'node:test';
import assert from 'node:assert/strict';
import { executeAutomatedRecoveryExercise } from '../../infrastructure/recovery/validate-recovery.mjs';

const recoveryReport = await executeAutomatedRecoveryExercise();

test('REC-00: Full 12-step automated disaster recovery exercise passes with 0 unresolved errors and HMAC signature', () => {
  assert.equal(recoveryReport.allPassed, true);
  assert.equal(recoveryReport.unresolvedErrors, 0);
  assert.equal(recoveryReport.rpoTargetMinutes, 5);
  assert.equal(recoveryReport.rtoTargetMinutes, 60);
  assert.equal(recoveryReport.signature.length, 64);
});

for (const step of recoveryReport.steps) {
  test(`REC-STEP-${String(step.step).padStart(2, '0')}: ${step.name} verified during isolated recovery drill`, () => {
    assert.equal(step.passed, true);
  });
}
