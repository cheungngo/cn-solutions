// Section 5: Two-Stage Weighted Duplicate Patient Detection
import {
  foldChineseVariant,
  normalizeHkPhone,
  normalizeHkDocument,
  canonicalEnglishOrderKey,
  diceBigramSimilarity
} from './patient-search.mjs';

export function computeDuplicateSimilarity(existing, candidate) {
  const docA = normalizeHkDocument(existing.documentNumber);
  const docB = normalizeHkDocument(candidate.documentNumber);

  // Rule: Contradictory verified identity documents prevent automatic association
  if (docA.length >= 5 && docB.length >= 5 && docA !== docB) {
    return {
      score: 0,
      exactIdentityMatch: false,
      contradictoryIdentity: true,
      action: 'ALLOW'
    };
  }

  // Missing fields must NOT be treated as positive matches
  const exactIdentityMatch = docA.length >= 5 && docB.length >= 5 && docA === docB;
  const identityScore = exactIdentityMatch ? 1 : 0;

  const mobA = normalizeHkPhone(existing.mobile);
  const mobB = normalizeHkPhone(candidate.mobile);
  const telA = normalizeHkPhone(existing.telephone);
  const telB = normalizeHkPhone(candidate.telephone);
  const phoneMatch =
    (mobA.length >= 6 && mobB.length >= 6 && mobA === mobB) ||
    (telA.length >= 6 && telB.length >= 6 && telA === telB);
  const phoneScore = phoneMatch ? 1 : 0;

  const dobScore =
    existing.dateOfBirth && candidate.dateOfBirth && existing.dateOfBirth === candidate.dateOfBirth
      ? 1
      : 0;

  let nameScore = 0;
  const zhA = foldChineseVariant(existing.chineseName || '');
  const zhB = foldChineseVariant(candidate.chineseName || '');
  if (zhA && zhB) {
    nameScore = zhA === zhB ? 1 : diceBigramSimilarity(zhA, zhB);
  }
  const enA = canonicalEnglishOrderKey(existing.englishName);
  const enB = canonicalEnglishOrderKey(candidate.englishName);
  if (enA && enB) {
    const enSim = enA === enB ? 1 : diceBigramSimilarity(enA, enB);
    nameScore = Math.max(nameScore, enSim);
  }

  const addrA = String(existing.addresses?.[0]?.fullAddress || '').trim().toLowerCase();
  const addrB = String(candidate.addresses?.[0]?.fullAddress || '').trim().toLowerCase();
  const addressScore = addrA.length >= 6 && addrB.length >= 6 ? diceBigramSimilarity(addrA, addrB) : 0;

  const weighted =
    0.45 * identityScore +
    0.20 * phoneScore +
    0.15 * dobScore +
    0.15 * nameScore +
    0.05 * addressScore;

  const rounded = Number(weighted.toFixed(4));

  // Rule: Exact identity document match ALWAYS triggers strong duplicate warning regardless of aggregate score
  let action = 'ALLOW';
  if (exactIdentityMatch || rounded >= 0.90) {
    action = 'STRONG_DUPLICATE_WARNING';
  } else if (rounded >= 0.75) {
    action = 'MANUAL_COMPARISON_REQUIRED';
  } else if (rounded >= 0.50) {
    action = 'POSSIBLE_MATCHES';
  }

  return {
    score: exactIdentityMatch ? Math.max(0.95, rounded) : rounded,
    exactIdentityMatch,
    contradictoryIdentity: false,
    action
  };
}

export function evaluateDuplicateCandidates(candidates, newPatient) {
  const matches = [];
  for (const existing of candidates) {
    if (!existing || existing.active === false || existing.mergedIntoPatientId) continue;
    const sim = computeDuplicateSimilarity(existing, newPatient);
    if (sim.action !== 'ALLOW') {
      matches.push({
        patientId: existing.id,
        patientCode: existing.patientCode,
        englishName: existing.englishName,
        chineseName: existing.chineseName,
        ...sim
      });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  const highestAction = matches[0]?.action || 'ALLOW';
  return { highestAction, matches };
}
