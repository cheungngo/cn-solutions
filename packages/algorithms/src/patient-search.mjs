// Section 4: Multi-stage Indexed Ranked Patient Search (Hong Kong Specific)
const ZH_HANS_TO_HANT_MAP = Object.freeze({
  '陈': '陳', '张': '張', '黄': '黃', '卢': '盧', '刘': '劉', '杨': '楊',
  '赵': '趙', '郑': '鄭', '谢': '謝', '钟': '鍾', '许': '許', '邓': '鄧',
  '冯': '馮', '叶': '葉', '苏': '蘇', '吕': '呂', '吴': '吳', '罗': '羅',
  '梁': '梁', '林': '林', '李': '李', '王': '王', '何': '何', '蔡': '蔡',
  '马': '馬', '朱': '朱', '胡': '胡', '郭': '郭', '关': '關', '欧': '歐',
  '区': '區', '庄': '莊', '萧': '蕭', '韩': '韓', '陆': '陸', '曾': '曾',
  '晓': '曉', '咏': '詠', '仪': '儀', '华': '華', '伟': '偉', '强': '強',
  '国': '國', '东': '東', '丽': '麗', '玲': '玲', '嘉': '嘉', '豪': '豪'
});

export function foldChineseVariant(str) {
  let out = '';
  for (const ch of String(str ?? '').normalize('NFKC')) {
    out += ZH_HANS_TO_HANT_MAP[ch] || ch;
  }
  return out;
}

export function normalizeHkPhone(raw) {
  let digits = String(raw ?? '').normalize('NFKC').replace(/[^0-9]/g, '');
  if (digits.startsWith('852') && digits.length > 8) {
    digits = digits.slice(3);
  }
  return digits;
}

export function normalizeHkDocument(raw) {
  return String(raw ?? '').normalize('NFKC').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

export function normalizeEnglishTokens(raw) {
  return String(raw ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function canonicalEnglishOrderKey(raw) {
  return normalizeEnglishTokens(raw).sort().join(' ');
}

export function classifyPatientQuery(rawInput) {
  const clean = String(rawInput ?? '').normalize('NFKC').trim();
  if (!clean) return { kind: 'EMPTY', clean: '' };
  if (/^CNS-\d+$/i.test(clean) || /^C\d{2}-\d+$/i.test(clean)) {
    return { kind: 'PATIENT_CODE', clean: clean.toUpperCase() };
  }
  if (/^[\+\d\s\-()]{6,}$/.test(clean) && normalizeHkPhone(clean).length >= 6) {
    return { kind: 'PHONE', clean: normalizeHkPhone(clean) };
  }
  if (/^[A-Za-z]{1,2}\d{5,8}[A-Za-z0-9()]*$/.test(clean.replace(/\s+/g, ''))) {
    return { kind: 'DOCUMENT_ID', clean: normalizeHkDocument(clean) };
  }
  if (/[\u4e00-\u9fff]/.test(clean)) {
    return { kind: 'CHINESE_NAME', clean: foldChineseVariant(clean.replace(/\s+/g, '')) };
  }
  if (/^[A-Za-z\s.'-]+$/.test(clean)) {
    return { kind: 'ENGLISH_NAME', clean: clean.toLowerCase().replace(/\s+/g, ' ') };
  }
  return { kind: 'MULTI_FIELD', clean };
}

export function diceBigramSimilarity(a, b) {
  const s1 = String(a || '').toLowerCase().replace(/\s+/g, '');
  const s2 = String(b || '').toLowerCase().replace(/\s+/g, '');
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1;
  if (s1.length < 2 || s2.length < 2) return s1 === s2 ? 1 : 0;
  const bigrams1 = new Map();
  for (let i = 0; i < s1.length - 1; i++) {
    const bg = s1.slice(i, i + 2);
    bigrams1.set(bg, (bigrams1.get(bg) || 0) + 1);
  }
  let overlap = 0;
  for (let i = 0; i < s2.length - 1; i++) {
    const bg = s2.slice(i, i + 2);
    const cnt = bigrams1.get(bg) || 0;
    if (cnt > 0) {
      overlap += 1;
      bigrams1.set(bg, cnt - 1);
    }
  }
  return (2 * overlap) / (s1.length - 1 + s2.length - 1);
}

// Indexed in-memory lookup structure avoiding full-table scan & O(N log N) sort
export class PatientSearchIndex {
  constructor() {
    this.byId = new Map();
    this.byCode = new Map();
    this.byPhone = new Map();
    this.byDoc = new Map();
    this.byExactToken = new Map(); // exact lowercase EN token or folded ZH full name -> Set<patientId>
    this.byEnPrefix = new Map();   // 2..4-char token prefix -> Set<patientId>
    this.byZhChar = new Map();     // folded Chinese char -> Set<patientId>
    this.sortedCodes = [];         // Sorted array of [code, id] for O(log n) B-tree binary lookup
  }

  _addSet(map, key, id) {
    if (!key) return;
    let set = map.get(key);
    if (!set) {
      set = new Set();
      map.set(key, set);
    }
    set.add(id);
  }

  rebuild(patients = []) {
    this.byId.clear();
    this.byCode.clear();
    this.byPhone.clear();
    this.byDoc.clear();
    this.byExactToken.clear();
    this.byEnPrefix.clear();
    this.byZhChar.clear();
    const codes = [];

    for (const p of patients) {
      if (!p || p.active === false) continue;
      this.byId.set(p.id, p);
      const code = String(p.patientCode || '').toUpperCase();
      if (code) {
        this.byCode.set(code, p.id);
        codes.push([code, p.id]);
      }
      for (const ph of [normalizeHkPhone(p.mobile), normalizeHkPhone(p.telephone)]) {
        if (ph) this._addSet(this.byPhone, ph, p.id);
      }
      for (const doc of [normalizeHkDocument(p.documentNumber), normalizeHkDocument(p.otherDocumentNumber)]) {
        if (doc) this._addSet(this.byDoc, doc, p.id);
      }
      for (const tok of normalizeEnglishTokens(p.englishName)) {
        this._addSet(this.byExactToken, tok, p.id);
        for (let len = 2; len <= Math.min(4, tok.length); len++) {
          this._addSet(this.byEnPrefix, tok.slice(0, len), p.id);
        }
      }
      const zhFolded = foldChineseVariant((p.chineseName || '').replace(/\s+/g, ''));
      if (zhFolded) this._addSet(this.byExactToken, zhFolded.toLowerCase(), p.id);
      for (const ch of zhFolded) {
        if (ch.trim()) this._addSet(this.byZhChar, ch, p.id);
      }
    }

    this.sortedCodes = codes.sort((a, b) => a[0].localeCompare(b[0]));
  }

  // O(log n) binary search by patient code
  binaryLookupCode(code) {
    const target = String(code || '').toUpperCase();
    let lo = 0;
    let hi = this.sortedCodes.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      const cmp = this.sortedCodes[mid][0].localeCompare(target);
      if (cmp === 0) return this.byId.get(this.sortedCodes[mid][1]) || null;
      if (cmp < 0) lo = mid + 1;
      else hi = mid - 1;
    }
    return null;
  }

  retrieveCandidates(rawQuery, maxCandidates = 250) {
    const cls = classifyPatientQuery(rawQuery);
    if (cls.kind === 'EMPTY') return [...this.byId.values()].slice(0, maxCandidates);

    const ids = new Set();
    const pushIds = (iter) => {
      if (!iter) return;
      for (const id of iter) {
        ids.add(id);
        if (ids.size >= maxCandidates) break;
      }
    };

    // First: O(1) exact token / full-name lookup (handles GIVEN9912, SURNAME42, 測試8888 instantly!)
    const foldedLower = foldChineseVariant(cls.clean).toLowerCase();
    pushIds(this.byExactToken.get(foldedLower));
    for (const tok of normalizeEnglishTokens(cls.clean)) {
      pushIds(this.byExactToken.get(tok));
    }

    if (cls.kind === 'PATIENT_CODE') {
      const exact = this.binaryLookupCode(cls.clean);
      if (exact) ids.add(exact.id);
    } else if (cls.kind === 'PHONE') {
      pushIds(this.byPhone.get(cls.clean));
    } else if (cls.kind === 'DOCUMENT_ID') {
      pushIds(this.byDoc.get(cls.clean));
    } else if (cls.kind === 'CHINESE_NAME') {
      for (const ch of cls.clean) pushIds(this.byZhChar.get(ch));
    } else if (cls.kind === 'ENGLISH_NAME') {
      for (const tok of normalizeEnglishTokens(cls.clean)) {
        const key = tok.slice(0, Math.min(4, Math.max(2, tok.length)));
        pushIds(this.byEnPrefix.get(key));
        if (tok.length >= 2) pushIds(this.byEnPrefix.get(tok.slice(0, 2)));
      }
    }

    // Multi-field or fallback bounded scan if indexed lookup yielded < 5 candidates
    if (ids.size < 5) {
      const codeHit = this.byCode.get(cls.clean.toUpperCase());
      if (codeHit) ids.add(codeHit);
      pushIds(this.byPhone.get(normalizeHkPhone(cls.clean)));
      pushIds(this.byDoc.get(normalizeHkDocument(cls.clean)));
      for (const ch of foldChineseVariant(cls.clean)) pushIds(this.byZhChar.get(ch));
      for (const tok of normalizeEnglishTokens(cls.clean)) {
        if (tok.length >= 2) pushIds(this.byEnPrefix.get(tok.slice(0, 2)));
      }
    }

    // Only scan bounded fallback if query was a short 1-char prefix or typo
    if (ids.size === 0) {
      for (const [id] of this.byId) {
        ids.add(id);
        if (ids.size >= maxCandidates) break;
      }
    }

    return [...ids].map((id) => this.byId.get(id)).filter(Boolean);
  }
}

// Section 4.1: Multi-stage ranking weights (1000..300 + demographic bonuses)
export function rankPatientCandidate(patient, rawQuery, extraCriteria = {}) {
  const clean = String(rawQuery ?? '').normalize('NFKC').trim();
  let baseScore = 0;

  if (clean) {
    const upper = clean.toUpperCase();
    const phoneQ = normalizeHkPhone(clean);
    const docQ = normalizeHkDocument(clean);
    const zhQ = foldChineseVariant(clean.replace(/\s+/g, ''));
    const enQ = clean.toLowerCase().replace(/\s+/g, ' ');
    const enCanonQ = canonicalEnglishOrderKey(clean);

    const pCode = String(patient.patientCode || '').toUpperCase();
    const pDoc = normalizeHkDocument(patient.documentNumber);
    const pOtherDoc = normalizeHkDocument(patient.otherDocumentNumber);
    const pMob = normalizeHkPhone(patient.mobile);
    const pTel = normalizeHkPhone(patient.telephone);
    const pZh = foldChineseVariant((patient.chineseName || '').replace(/\s+/g, ''));
    const pEn = (patient.englishName || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const pEnCanon = canonicalEnglishOrderKey(patient.englishName);

    if (pCode && pCode === upper) {
      baseScore = 1000;
    } else if (docQ.length >= 5 && (pDoc === docQ || pOtherDoc === docQ)) {
      baseScore = 950;
    } else if (phoneQ.length >= 6 && (pMob === phoneQ || pTel === phoneQ)) {
      baseScore = 850;
    } else if (zhQ && pZh && pZh === zhQ) {
      baseScore = 800;
    } else if (enQ && pEn && (pEn === enQ || (enCanonQ && pEnCanon === enCanonQ))) {
      baseScore = 750;
    } else if ((enQ && pEn.startsWith(enQ)) || (zhQ && pZh.startsWith(zhQ)) || (pCode && pCode.startsWith(upper))) {
      baseScore = 600;
    } else if (
      (enQ && pEn.includes(enQ)) ||
      (zhQ && pZh.includes(zhQ)) ||
      (phoneQ.length >= 4 && (pMob.includes(phoneQ) || pTel.includes(phoneQ))) ||
      (pCode && pCode.includes(upper))
    ) {
      baseScore = 450;
    } else if (enQ.length >= 3 && diceBigramSimilarity(pEnCanon || pEn, enCanonQ || enQ) >= 0.62) {
      baseScore = 300;
    }
  } else {
    baseScore = 1;
  }

  if (baseScore === 0) return 0;

  let bonus = 0;
  if (extraCriteria.dateOfBirth && patient.dateOfBirth === extraCriteria.dateOfBirth) {
    bonus += 150;
  }
  if (extraCriteria.gender && patient.gender === extraCriteria.gender) {
    bonus += 50;
  }
  if (extraCriteria.primaryDoctorId && patient.primaryDoctorId === extraCriteria.primaryDoctorId) {
    bonus += 50;
  }

  return baseScore + bonus;
}
