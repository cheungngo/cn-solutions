export function checkClinicalIntegrity(state) {
  const issues = [];
  // INT-001: Patient numbers must be unique per organization
  const seenCodes = new Set();
  for (const p of state.patients || []) {
    const key = `${p.organizationId}:${p.patientCode}`;
    if (seenCodes.has(key)) issues.push({ id: 'INT-001', message: `Duplicate patient number ${p.patientCode}` });
    seenCodes.add(key);
  }

  // INT-002 & INT-003: Finalized clinical versions immutable & amendment chains complete (1..version)
  for (const c of state.consultations || []) {
    if (c.status === 'DRAFT') continue;
    const versions = (state.consultationVersions || [])
      .filter((v) => v.consultationId === c.id)
      .sort((a, b) => a.versionNumber - b.versionNumber);
    if (versions.length !== c.version) {
      issues.push({ id: 'INT-003', message: `Consultation ${c.id} has ${versions.length} versions but header version is ${c.version}` });
    }
    for (let idx = 0; idx < versions.length; idx++) {
      if (versions[idx].versionNumber !== idx + 1) {
        issues.push({ id: 'INT-003', message: `Broken amendment sequence on consultation ${c.id}` });
      }
      if (idx > 0 && !versions[idx].amendmentReason) {
        issues.push({ id: 'INT-002', message: `Amendment version ${idx + 1} on ${c.id} missing reason` });
      }
    }
  }

  // INT-010: Dispensing records must reference valid prescriptions
  const rxMap = new Map((state.prescriptions || []).map((r) => [r.id, r]));
  for (const disp of state.dispensations || []) {
    if (!rxMap.has(disp.prescriptionId)) {
      issues.push({ id: 'INT-010', message: `Dispensation ${disp.id} references unknown prescription ${disp.prescriptionId}` });
    }
  }

  return issues;
}
