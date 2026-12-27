import crypto from 'node:crypto';
import {
  hashPassword,
  verifyPassword,
  sha256Hex,
  encryptSensitiveField,
  maskDocumentId,
  generateTotpSecret,
  verifyTotpCode
} from '../common/crypto.mjs';
import {
  HttpError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError
} from '../common/errors.mjs';
import {
  canAccess,
  sanitizePatientForUser,
  PERMISSION_TREE
} from '../../../../packages/permissions/src/index.mjs';
import {
  validatePatientPayload,
  validateAppointmentPayload
} from '../../../../packages/validation/src/index.mjs';
import {
  formatPatientCode,
  normalizeSearchTerm,
  normalizeDocumentId,
  parseTimeToMinutes,
  resolveDurationMinutes,
  generateTimeSlots,
  appointmentsOverlap,
  canTransitionQueueStatus,
  canCompleteQueue,
  getClinicBusinessDate,
  getStockStatus,
  calculateWeightedAverageCostCents,
  calculateInvoice,
  deriveInvoiceStatus,
  REPORT_CATALOG,
  getAvailableReports,
  resolveSettings,
  renderDocumentTemplate
} from '../../../../packages/utilities/src/index.mjs';
import {
  PatientSearchIndex,
  rankPatientCandidate,
  evaluateDuplicateCandidates,
  AvailabilityBitmap,
  recommendAppointmentSlots,
  StablePriorityQueue,
  recordQueueLifecycleTransition,
  EwmaWaitingTimeEstimator,
  allocateTransactionalFEFO,
  reconcileInventoryLedger,
  forecastStockReplenishment,
  FINANCIAL_ACCOUNTS,
  createBalancedJournalEntry,
  createReversalJournalEntry,
  allocateLargestRemainder,
  formatHktFreshness,
  rebuildIncrementalReportProjections
} from '../../../../packages/algorithms/src/index.mjs';
import {
  EnvelopeKeyManager,
  toPatientSearchResult,
  toPatientQueueSummary,
  toPatientBillingSummary,
  generateOpaqueStorageKey
} from '../../../../packages/security/src/index.mjs';
import {
  appendTamperEvidentAuditEvent,
  createSignedAuditBatchManifest,
  verifyAuditChainAndManifests
} from '../../../../packages/audit/src/index.mjs';
import { sortForDeterministicLock } from '../../../../packages/transactions/src/index.mjs';
import { assertExpectedVersion, createImmutableConsultationVersionSnapshot } from '../../../../packages/domain/src/index.mjs';
import { paginateByCursor } from '../../../../packages/database/src/index.mjs';
import { runFullIntegritySuite } from '../../../../packages/integrity/src/reconciliation-engine.mjs';
import { OperationalAnomalyMonitor } from '../../../../packages/observability/src/index.mjs';
import { ClinicEvent, NOTIFICATION_CATEGORIES } from '../../../../packages/shared-types/src/index.mjs';

export function createCnsDomainEngine(store) {
  const kms = new EnvelopeKeyManager();
  const patientIndex = new PatientSearchIndex();
  const bitmapCache = new Map(); // derived cache key: doctorId|date -> AvailabilityBitmap
  const waitEstimator = new EwmaWaitingTimeEstimator(0.25, 18);
  const anomalyMonitor = new OperationalAnomalyMonitor();
  let indexedPatientRef = null;

  function ensurePatientIndex(state) {
    if (indexedPatientRef !== state.patients) {
      patientIndex.rebuild(state.patients);
      indexedPatientRef = state.patients;
    }
  }

  function invalidateBitmapCache(doctorId = null) {
    if (!doctorId) {
      bitmapCache.clear();
      return;
    }
    for (const key of bitmapCache.keys()) {
      if (key.startsWith(`${doctorId}|`)) bitmapCache.delete(key);
    }
  }

  function getOrBuildAvailabilityBitmap(state, clinic, doctorId, date) {
    const cacheKey = `${doctorId}|${clinic.id}|${date}`;
    if (bitmapCache.has(cacheKey)) return bitmapCache.get(cacheKey);
    const openMin = parseTimeToMinutes(clinic.openTime || '09:00');
    const closeMin = parseTimeToMinutes(clinic.closeTime || '21:00');
    const bm = new AvailabilityBitmap(openMin, closeMin);
    if (state.publicHolidays.some((h) => h.clinicId === clinic.id && h.holidayDate === date)) {
      bm.markRangeUnavailable(0, 24 * 60);
    } else {
      const appts = state.appointments.filter(
        (a) =>
          a.doctorId === doctorId &&
          ['SCHEDULED', 'CONFIRMED', 'CHECKED_IN'].includes(a.status) &&
          getClinicBusinessDate(new Date(a.startAt), clinic.timezone) === date
      );
      for (const a of appts) {
        const sDate = new Date(a.startAt);
        const eDate = new Date(a.endAt);
        const sHk = new Intl.DateTimeFormat('en-GB', { timeZone: clinic.timezone, hour: '2-digit', minute: '2-digit', hour12: false }).format(sDate);
        const eHk = new Intl.DateTimeFormat('en-GB', { timeZone: clinic.timezone, hour: '2-digit', minute: '2-digit', hour12: false }).format(eDate);
        bm.markRangeUnavailable(parseTimeToMinutes(sHk), parseTimeToMinutes(eHk));
      }
    }
    bitmapCache.set(cacheKey, bm);
    return bm;
  }

  function recordAudit(state, { actor, clinicId = null, action, resourceType, resourceId = null, result = 'SUCCESS', requestId = null, changedFields = [], reason = null, previousVersion = null, resultingVersion = null }) {
    state.auditLogs = state.auditLogs || [];
    appendTamperEvidentAuditEvent(state.auditLogs, {
      organizationId: actor?.organizationId || state.organizations[0].id,
      clinicId,
      actorId: actor?.userId || 'system',
      actorUsername: actor?.username || 'system',
      action,
      resourceType,
      resourceId,
      result,
      requestId: requestId || crypto.randomUUID(),
      changedFields,
      reason,
      previousVersion,
      resultingVersion
    });
  }
  function buildUserContext(state, user) {
    const roleSet = new Set(user.roles || []);
    const permSet = new Set();
    for (const r of state.roles) {
      if (roleSet.has(r.name)) {
        for (const p of r.permissions) permSet.add(p);
      }
    }
    for (const extra of user.extraPermissions || []) permSet.add(extra);
    return {
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      organizationId: user.organizationId,
      roles: [...roleSet],
      permissions: permSet,
      clinicIds: new Set(user.clinicIds || []),
      doctorIds: new Set(user.doctorIds || []),
      linkedDoctorId: user.linkedDoctorId || null,
      restrictPatientData: Boolean(user.restrictPatientData),
      restrictMedicalRecords: Boolean(user.restrictMedicalRecords),
      active: user.active !== false
    };
  }

  function assertPermission(state, user, permission, resource, requestId) {
    if (!canAccess(user, permission, resource)) {
      recordAudit(state, {
        actor: user,
        clinicId: resource.clinicId || null,
        action: `ACCESS_DENIED:${permission}`,
        resourceType: resource.category || 'RESOURCE',
        resourceId: null,
        result: 'DENIED',
        requestId
      });
      throw new ForbiddenError(`Missing permission '${permission}' or unauthorized clinic/doctor scope.`);
    }
  }

  function checkIdempotency(state, scopeKey, idempotencyKey) {
    if (!idempotencyKey) return null;
    const composite = `${scopeKey}:${idempotencyKey}`;
    return state.idempotencyRecords[composite] || null;
  }

  function saveIdempotency(state, scopeKey, idempotencyKey, value) {
    if (!idempotencyKey) return;
    state.idempotencyRecords[`${scopeKey}:${idempotencyKey}`] = value;
  }

  return {
    // ========================================================================
    // AUTHENTICATION, MFA & SESSIONS
    // ========================================================================
    async login({ username, password, ipAddress = '', userAgent = '' }) {
      return store.runInTransaction((state) => {
        const cleanUser = String(username || '').trim().toLowerCase();
        const user = state.users.find((u) => u.username.toLowerCase() === cleanUser);
        if (!user || user.active === false || !verifyPassword(password, user.passwordHash)) {
          recordAudit(state, {
            actor: { userId: user?.id || 'anonymous', username: cleanUser || 'anonymous', organizationId: state.organizations[0].id },
            action: 'AUTH_LOGIN_FAILED',
            resourceType: 'AUTH',
            result: 'FAILED'
          });
          throw new UnauthorizedError('Invalid username or password.');
        }

        if (user.mfaEnabled) {
          const challengeToken = crypto.randomBytes(24).toString('hex');
          const smsOtp = '246810'; // Deterministic synthetic SMS OTP fallback in sandbox/dev
          state.mfaChallenges.push({
            tokenHash: sha256Hex(challengeToken),
            userId: user.id,
            smsOtpHash: sha256Hex(smsOtp),
            expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString()
          });
          recordAudit(state, {
            actor: buildUserContext(state, user),
            action: 'AUTH_MFA_CHALLENGE_ISSUED',
            resourceType: 'AUTH',
            resourceId: user.id
          });
          return {
            mfaRequired: true,
            challengeToken,
            methods: [
              ...(user.totpEnabled ? ['TOTP'] : []),
              ...(user.otpPhones?.length ? ['SMS_OTP'] : [])
            ]
          };
        }

        const rawToken = crypto.randomBytes(32).toString('hex');
        const csrfToken = crypto.randomBytes(24).toString('hex');
        state.sessions.push({
          id: crypto.randomUUID(),
          userId: user.id,
          tokenHash: sha256Hex(rawToken),
          csrfToken,
          mfaVerified: true,
          ipAddress,
          userAgent,
          expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
          lastActivityAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        });

        const ctx = buildUserContext(state, user);
        recordAudit(state, { actor: ctx, action: 'AUTH_LOGIN_SUCCESS', resourceType: 'SESSION', resourceId: user.id });
        return { mfaRequired: false, sessionToken: rawToken, csrfToken, user: this._serializeMe(state, ctx) };
      });
    },

    async verifyMfa({ challengeToken, code, ipAddress = '', userAgent = '' }) {
      return store.runInTransaction((state) => {
        const hash = sha256Hex(challengeToken || '');
        const idx = state.mfaChallenges.findIndex((c) => c.tokenHash === hash);
        if (idx < 0) throw new UnauthorizedError('Invalid or expired MFA challenge.');
        const challenge = state.mfaChallenges[idx];
        if (new Date(challenge.expiresAt).getTime() < Date.now()) {
          state.mfaChallenges.splice(idx, 1);
          throw new UnauthorizedError('MFA challenge expired.');
        }

        const user = state.users.find((u) => u.id === challenge.userId);
        if (!user || user.active === false) throw new UnauthorizedError('Account inactive.');

        const validTotp = user.totpEnabled && user.totpSecret && verifyTotpCode(user.totpSecret, code);
        const validSms = sha256Hex(String(code || '').trim()) === challenge.smsOtpHash;

        if (!validTotp && !validSms) {
          recordAudit(state, { actor: buildUserContext(state, user), action: 'AUTH_MFA_FAILED', resourceType: 'AUTH', resourceId: user.id, result: 'FAILED' });
          throw new UnauthorizedError('Invalid MFA verification code.');
        }

        state.mfaChallenges.splice(idx, 1);
        const rawToken = crypto.randomBytes(32).toString('hex');
        const csrfToken = crypto.randomBytes(24).toString('hex');
        state.sessions.push({
          id: crypto.randomUUID(),
          userId: user.id,
          tokenHash: sha256Hex(rawToken),
          csrfToken,
          mfaVerified: true,
          ipAddress,
          userAgent,
          expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
          lastActivityAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        });

        const ctx = buildUserContext(state, user);
        recordAudit(state, { actor: ctx, action: 'AUTH_MFA_VERIFIED', resourceType: 'SESSION', resourceId: user.id });
        return { sessionToken: rawToken, csrfToken, user: this._serializeMe(state, ctx) };
      });
    },

    authenticateToken(rawToken) {
      if (!rawToken) throw new UnauthorizedError();
      return store.read((state) => {
        const hash = sha256Hex(rawToken);
        const session = state.sessions.find((s) => s.tokenHash === hash);
        if (!session) throw new UnauthorizedError('Invalid session.');
        if (new Date(session.expiresAt).getTime() < Date.now()) {
          throw new UnauthorizedError('Session expired.');
        }
        const user = state.users.find((u) => u.id === session.userId);
        if (!user || user.active === false) throw new UnauthorizedError('User inactive.');
        session.lastActivityAt = new Date().toISOString();
        return { session, user: buildUserContext(state, user) };
      });
    },

    async logout(rawToken, actor) {
      return store.runInTransaction((state) => {
        const hash = sha256Hex(rawToken || '');
        state.sessions = state.sessions.filter((s) => s.tokenHash !== hash);
        if (actor) recordAudit(state, { actor, action: 'AUTH_LOGOUT', resourceType: 'SESSION', resourceId: actor.userId });
        return { ok: true };
      });
    },

    async changePassword(actor, { oldPassword, newPassword }) {
      if (!newPassword || String(newPassword).length < 8) {
        throw new HttpError(400, 'WEAK_PASSWORD', 'New password must be at least 8 characters.');
      }
      return store.runInTransaction((state) => {
        const user = state.users.find((u) => u.id === actor.userId);
        if (!user || !verifyPassword(oldPassword, user.passwordHash)) {
          throw new UnauthorizedError('Current password is incorrect.');
        }
        user.passwordHash = hashPassword(newPassword);
        user.updatedAt = new Date().toISOString();
        recordAudit(state, { actor, action: 'AUTH_PASSWORD_CHANGED', resourceType: 'USER', resourceId: user.id });
        return { ok: true };
      });
    },

    _serializeMe(state, ctx) {
      const clinics = state.clinics.filter((c) => c.active && ctx.clinicIds.has(c.id));
      const doctors = state.doctors.filter((d) => d.active && (ctx.doctorIds.size === 0 || ctx.doctorIds.has(d.id)));
      const settings = resolveSettings(
        state.systemSettings[ctx.organizationId] || {},
        {},
        {},
        ctx.linkedDoctorId ? (state.doctorSettings[ctx.linkedDoctorId] || {}) : {}
      );
      return {
        userId: ctx.userId,
        username: ctx.username,
        displayName: ctx.displayName,
        organizationId: ctx.organizationId,
        roles: ctx.roles,
        permissions: [...ctx.permissions],
        linkedDoctorId: ctx.linkedDoctorId,
        restrictPatientData: ctx.restrictPatientData,
        restrictMedicalRecords: ctx.restrictMedicalRecords,
        availableClinics: clinics,
        availableDoctors: doctors,
        settings
      };
    },

    getMe(actor) {
      return store.read((state) => this._serializeMe(state, actor));
    },

    // ========================================================================
    // DASHBOARD SUMMARY
    // ========================================================================
    getDashboardSummary(actor, clinicId) {
      return store.read((state) => {
        if (!actor.clinicIds.has(clinicId)) throw new ForbiddenError('Unauthorized clinic selection.');
        const clinic = state.clinics.find((c) => c.id === clinicId);
        if (!clinic) throw new NotFoundError('Clinic not found.');
        const businessDate = getClinicBusinessDate(new Date(), clinic.timezone);

        const queue = state.queueEntries.filter((q) => q.clinicId === clinicId && q.businessDate === businessDate);
        const queueCounts = {
          waiting: queue.filter((q) => q.status === 'WAITING' || q.status === 'CALLING').length,
          consulting: queue.filter((q) => q.status === 'IN_CONSULTATION').length,
          postConsult: queue.filter((q) => q.status === 'POST_CONSULTATION').length,
          completed: queue.filter((q) => q.status === 'COMPLETED').length,
          totalActive: queue.filter((q) => !['COMPLETED', 'CANCELLED'].includes(q.status)).length
        };

        const lowStock = state.inventoryItems
          .filter((item) => item.active && item.type === 'DRUG')
          .map((item) => {
            const available = state.stockBatches
              .filter((b) => b.clinicId === clinicId && b.inventoryItemId === item.id)
              .reduce((sum, b) => sum + b.quantityAvailable, 0);
            const status = getStockStatus(available, item.reorderLevel);
            return { id: item.id, code: item.code, name: item.name, available, reorderLevel: item.reorderLevel, status };
          })
          .filter((row) => row.status !== 'NORMAL')
          .sort((a, b) => a.available - b.available);

        const notifications = state.notifications.filter((n) => n.clinicId === clinicId).slice(0, 25);

        return {
          clinicId,
          businessDate,
          queueCounts,
          lowStock,
          notifications,
          notificationCategories: NOTIFICATION_CATEGORIES
        };
      });
    },

    // ========================================================================
    // PATIENTS (Algorithms A & B + Optimistic Locking)
    // ========================================================================
    async searchPatients(actor, dto = {}) {
      return store.runInTransaction((state) => {
        const clinicId = dto.clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'patients.read', {
          organizationId: actor.organizationId,
          clinicId,
          category: 'PATIENT'
        });

        const keyword = normalizeSearchTerm(dto.keyword || '');
        const page = Math.max(1, Number(dto.page || 1));
        const pageSize = Math.min(100, Math.max(1, Number(dto.pageSize || 20)));

        let candidates = state.patients.filter((p) => {
          if (p.organizationId !== actor.organizationId || p.active === false) return false;
          // Scope check: patient must belong to at least one clinic permitted for actor
          return p.clinicIds.some((cid) => actor.clinicIds.has(cid));
        });

        // Advanced Search 11-field filters (CSX Section 3.5)
        if (dto.documentType) candidates = candidates.filter((p) => p.documentType === dto.documentType);
        if (dto.documentNumber) {
          const d = normalizeDocumentId(dto.documentNumber);
          candidates = candidates.filter((p) => normalizeDocumentId(p.documentNumber).includes(d));
        }
        if (dto.otherDocumentNumber) {
          const od = normalizeDocumentId(dto.otherDocumentNumber);
          candidates = candidates.filter((p) => normalizeDocumentId(p.otherDocumentNumber).includes(od));
        }
        if (dto.primaryDoctorId) candidates = candidates.filter((p) => p.primaryDoctorId === dto.primaryDoctorId);
        if (dto.insurerName) {
          const ins = dto.insurerName.toLowerCase();
          candidates = candidates.filter((p) => (p.insurances || []).some((i) => i.insurerName.toLowerCase().includes(ins)));
        }
        if (dto.policyNumber) {
          const pol = dto.policyNumber.toLowerCase();
          candidates = candidates.filter((p) => (p.insurances || []).some((i) => i.policyNumber.toLowerCase().includes(pol)));
        }
        if (dto.dateOfBirth) candidates = candidates.filter((p) => p.dateOfBirth === dto.dateOfBirth);
        if (dto.referrerCategory) candidates = candidates.filter((p) => (p.referrerCategory || '').toLowerCase().includes(dto.referrerCategory.toLowerCase()));
        if (dto.referrerName) candidates = candidates.filter((p) => (p.referrerName || '').toLowerCase().includes(dto.referrerName.toLowerCase()));
        if (dto.mobile) candidates = candidates.filter((p) => (p.mobile || '').includes(dto.mobile.trim()));
        if (dto.telephone) candidates = candidates.filter((p) => (p.telephone || '').includes(dto.telephone.trim()));

        ensurePatientIndex(state);
        const indexedSubset = keyword
          ? new Set(patientIndex.retrieveCandidates(keyword, 500).map((p) => p.id))
          : null;
        const pool = indexedSubset && candidates.length > 500
          ? candidates.filter((p) => indexedSubset.has(p.id))
          : candidates;

        let scored;
        if (keyword) {
          scored = pool
            .map((p) => ({ patient: p, score: rankPatientCandidate(p, keyword, dto) }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score || a.patient.patientCode.localeCompare(b.patient.patientCode));
        } else {
          scored = pool
            .map((p) => ({ patient: p, score: 1 }))
            .sort((a, b) => a.patient.patientCode.localeCompare(b.patient.patientCode));
        }

        const total = scored.length;
        const slice = scored.slice((page - 1) * pageSize, page * pageSize);
        const lastSeq = state.patientCodeSequences[actor.organizationId] || 0;

        if (keyword) {
          recordAudit(state, {
            actor,
            clinicId,
            action: 'PATIENT_SEARCHED',
            resourceType: 'PATIENT',
            reason: `Matched ${total} record(s)`
          });
        }

        return {
          items: slice.map(({ patient, score }) => toPatientSearchResult(patient, score)),
          total,
          page,
          pageSize,
          totalDirectoryPatients: state.patients.filter((p) => p.organizationId === actor.organizationId && p.active !== false).length,
          lastPatientCode: lastSeq > 0 ? formatPatientCode(lastSeq) : 'CNS-00000000'
        };
      });
    },

    getPatientById(actor, patientId, clinicId) {
      return store.read((state) => {
        const patient = state.patients.find((p) => p.id === patientId && p.organizationId === actor.organizationId);
        if (!patient) throw new NotFoundError('Patient not found.');
        const targetClinic = clinicId || patient.clinicIds.find((c) => actor.clinicIds.has(c));
        assertPermission(state, actor, 'patients.read', {
          organizationId: actor.organizationId,
          clinicId: targetClinic,
          category: 'PATIENT'
        });
        return {
          ...sanitizePatientForUser(actor, patient, true),
          callLogs: state.patientCallLogs.filter((c) => c.patientId === patient.id),
          recalls: state.recalls.filter((r) => r.patientId === patient.id),
          appointments: state.appointments.filter((a) => a.patientId === patient.id)
        };
      });
    },

    async createPatient(actor, dto) {
      validatePatientPayload(dto, { isUpdate: false });
      return store.runInTransaction((state) => {
        const clinicId = dto.clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'patients.create', {
          organizationId: actor.organizationId,
          clinicId,
          category: 'PATIENT'
        });

        const dupEval = evaluateDuplicateCandidates(state.patients, dto);
        if ((dupEval.highestAction === 'STRONG_DUPLICATE_WARNING' || dupEval.highestAction === 'MANUAL_COMPARISON_REQUIRED') && !dto.confirmDuplicateOverride) {
          throw new ConflictError(
            'Potential duplicate patient record detected. Confirm override or open existing record.',
            'DUPLICATE_PATIENT_DETECTED'
          );
        }

        const settings = resolveSettings(state.systemSettings[actor.organizationId] || {});
        let patientCode = String(dto.patientCode || '').trim();
        if (!patientCode || settings.autoGeneratePatientCode) {
          const nextNum = (state.patientCodeSequences[actor.organizationId] || 0) + 1;
          state.patientCodeSequences[actor.organizationId] = nextNum;
          patientCode = formatPatientCode(nextNum);
        } else if (state.patients.some((p) => p.organizationId === actor.organizationId && p.patientCode === patientCode)) {
          throw new ConflictError(`Patient code ${patientCode} already exists.`);
        }

        const nowIso = new Date().toISOString();
        const docNo = String(dto.documentNumber || '').trim();
        const patient = {
          id: crypto.randomUUID(),
          organizationId: actor.organizationId,
          patientCode,
          englishName: normalizeSearchTerm(dto.englishName || ''),
          chineseName: normalizeSearchTerm(dto.chineseName || ''),
          salutation: dto.salutation || '',
          gender: dto.gender || settings.defaultGender || 'UNKNOWN',
          dateOfBirth: dto.dateOfBirth || null,
          documentType: dto.documentType || 'HKID',
          documentNumber: docNo,
          documentNumberHash: docNo ? sha256Hex(normalizeDocumentId(docNo)) : '',
          documentNumberMasked: maskDocumentId(docNo),
          documentNumberEnc: encryptSensitiveField(docNo),
          otherDocumentNumber: String(dto.otherDocumentNumber || '').trim(),
          mobileAreaCode: dto.mobileAreaCode || '+852',
          mobile: String(dto.mobile || '').trim(),
          telephoneAreaCode: dto.telephoneAreaCode || '+852',
          telephone: String(dto.telephone || '').trim(),
          email: String(dto.email || '').trim(),
          occupation: dto.occupation || '',
          category: dto.category || 'Private',
          bloodType: dto.bloodType || '',
          primaryDoctorId: dto.primaryDoctorId || null,
          referrerCategory: dto.referrerCategory || '',
          referrerName: dto.referrerName || '',
          familyHistory: dto.familyHistory || '',
          remarks: dto.remarks || '',
          ehrssId: dto.ehrssId || '',
          clinicIds: Array.from(new Set([clinicId, ...(dto.clinicIds || [])])),
          addresses: dto.addresses || [],
          emergencyContacts: dto.emergencyContacts || [],
          relationships: dto.relationships || [],
          insurances: dto.insurances || [],
          allergies: dto.allergies || [],
          marketingConsent: Boolean(dto.marketingConsent),
          active: true,
          version: 1,
          createdAt: nowIso,
          updatedAt: nowIso
        };

        state.patients.push(patient);
        recordAudit(state, {
          actor,
          clinicId,
          action: 'PATIENT_CREATED',
          resourceType: 'PATIENT',
          resourceId: patient.id
        });

        return sanitizePatientForUser(actor, patient, true);
      });
    },

    async updatePatient(actor, patientId, dto) {
      validatePatientPayload(dto, { isUpdate: true });
      return store.runInTransaction((state) => {
        const patient = state.patients.find((p) => p.id === patientId && p.organizationId === actor.organizationId);
        if (!patient) throw new NotFoundError('Patient not found.');
        const clinicId = dto.clinicId || patient.clinicIds.find((c) => actor.clinicIds.has(c));
        assertPermission(state, actor, 'patients.update', {
          organizationId: actor.organizationId,
          clinicId,
          category: 'PATIENT'
        });

        // Section 34.1: Optimistic locking check
        if (dto.version !== undefined && Number(dto.version) !== patient.version) {
          throw new ConflictError('Record changed by another user. Reload before saving.', 'OPTIMISTIC_LOCK_CONFLICT');
        }

        const editableFields = [
          'englishName', 'chineseName', 'salutation', 'gender', 'dateOfBirth',
          'otherDocumentNumber', 'mobileAreaCode', 'mobile', 'telephoneAreaCode', 'telephone',
          'email', 'occupation', 'category', 'bloodType', 'primaryDoctorId',
          'referrerCategory', 'referrerName', 'remarks', 'ehrssId',
          'addresses', 'emergencyContacts', 'relationships', 'insurances', 'marketingConsent'
        ];
        if (!actor.restrictMedicalRecords) {
          editableFields.push('familyHistory', 'allergies');
        }

        const changedFields = [];
        for (const key of editableFields) {
          if (dto[key] !== undefined && JSON.stringify(dto[key]) !== JSON.stringify(patient[key])) {
            patient[key] = dto[key];
            changedFields.push(key);
          }
        }
        if (dto.documentNumber !== undefined && dto.documentNumber !== patient.documentNumber) {
          const docNo = String(dto.documentNumber || '').trim();
          patient.documentType = dto.documentType || patient.documentType || 'HKID';
          patient.documentNumber = docNo;
          patient.documentNumberHash = docNo ? sha256Hex(normalizeDocumentId(docNo)) : '';
          patient.documentNumberMasked = maskDocumentId(docNo);
          patient.documentNumberEnc = encryptSensitiveField(docNo);
          changedFields.push('documentNumber');
        }
        if (clinicId && !patient.clinicIds.includes(clinicId)) {
          patient.clinicIds.push(clinicId);
        }

        patient.version += 1;
        patient.updatedAt = new Date().toISOString();

        recordAudit(state, {
          actor,
          clinicId,
          action: 'PATIENT_UPDATED',
          resourceType: 'PATIENT',
          resourceId: patient.id,
          changedFields
        });

        return sanitizePatientForUser(actor, patient, true);
      });
    },

    async addPatientCallLog(actor, patientId, { clinicId, summary }) {
      return store.runInTransaction((state) => {
        assertPermission(state, actor, 'patients.update', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        const entry = {
          id: crypto.randomUUID(),
          patientId,
          clinicId,
          summary: String(summary || '').trim(),
          recordedBy: actor.userId,
          calledAt: new Date().toISOString()
        };
        state.patientCallLogs.unshift(entry);
        recordAudit(state, { actor, clinicId, action: 'PATIENT_CALL_LOGGED', resourceType: 'PATIENT', resourceId: patientId });
        return entry;
      });
    },

    // ========================================================================
    // APPOINTMENTS & SCHEDULING ENGINE (Section 12)
    // ========================================================================
    listAppointments(actor, { clinicId, doctorId, date, startDate, endDate }) {
      return store.read((state) => {
        assertPermission(state, actor, 'appointments.read', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        return state.appointments
          .filter((a) => {
            if (a.clinicId !== clinicId) return false;
            if (doctorId && doctorId !== 'ALL' && a.doctorId !== doctorId) return false;
            const localDate = getClinicBusinessDate(new Date(a.startAt));
            if (date && localDate !== date) return false;
            if (startDate && localDate < startDate) return false;
            if (endDate && localDate > endDate) return false;
            return true;
          })
          .map((a) => {
            const p = state.patients.find((pt) => pt.id === a.patientId);
            const d = state.doctors.find((dr) => dr.id === a.doctorId);
            return {
              ...a,
              patientCode: p?.patientCode || '',
              patientName: p?.chineseName || p?.englishName || '',
              patientEnglishName: p?.englishName || '',
              patientMobile: p?.mobile || '',
              doctorName: d?.nameEn || ''
            };
          })
          .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
      });
    },

    getAvailableSlots(actor, { clinicId, doctorId, date, durationMinutes = 15 }) {
      return store.read((state) => {
        assertPermission(state, actor, 'appointments.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const clinic = state.clinics.find((c) => c.id === clinicId);
        if (!clinic) throw new NotFoundError('Clinic not found.');
        const isHoliday = state.publicHolidays.some((h) => h.clinicId === clinicId && h.holidayDate === date);
        if (isHoliday) return { holiday: true, slots: [] };

        const resolvedDur = resolveDurationMinutes(durationMinutes, clinic.slotMinutes);
        const allSlots = generateTimeSlots(
          parseTimeToMinutes(clinic.openTime),
          parseTimeToMinutes(clinic.closeTime),
          clinic.slotMinutes,
          resolvedDur
        );

        const activeAppts = state.appointments.filter(
          (a) =>
            a.doctorId === doctorId &&
            ['SCHEDULED', 'CONFIRMED', 'CHECKED_IN'].includes(a.status) &&
            getClinicBusinessDate(new Date(a.startAt)) === date
        );

        const available = allSlots.filter((hhmm) => {
          const s = new Date(`${date}T${hhmm}:00+08:00`);
          const e = new Date(s.getTime() + resolvedDur * 60000);
          return !activeAppts.some((a) => appointmentsOverlap(a.startAt, a.endAt, s, e));
        });

        return { holiday: false, slots: available };
      });
    },

    async createAppointment(actor, dto, idempotencyKey = null) {
      validateAppointmentPayload(dto);
      return store.runInTransaction((state, emit) => {
        const cached = checkIdempotency(state, 'appt.create', idempotencyKey);
        if (cached) return cached;

        assertPermission(state, actor, 'appointments.create', {
          organizationId: actor.organizationId,
          clinicId: dto.clinicId,
          doctorId: dto.doctorId,
          category: 'PATIENT'
        });

        const clinic = state.clinics.find((c) => c.id === dto.clinicId);
        if (!clinic) throw new NotFoundError('Clinic not found.');
        const patient = state.patients.find((p) => p.id === dto.patientId && p.organizationId === actor.organizationId);
        if (!patient) throw new NotFoundError('Patient not found.');

        const durationMinutes = resolveDurationMinutes(dto.durationMinutes ?? clinic.slotMinutes, clinic.slotMinutes);
        const start = new Date(dto.startAt);
        const end = dto.endAt ? new Date(dto.endAt) : new Date(start.getTime() + durationMinutes * 60000);
        const dateStr = getClinicBusinessDate(start, clinic.timezone);

        if (state.publicHolidays.some((h) => h.clinicId === clinic.id && h.holidayDate === dateStr)) {
          throw new ConflictError(`Clinic ${clinic.code} is closed for a public holiday on ${dateStr}.`, 'PUBLIC_HOLIDAY_CONFLICT');
        }

        // Database-equivalent prevent_doctor_overlap check across all clinics in organization
        const conflict = state.appointments.find(
          (a) =>
            a.organizationId === actor.organizationId &&
            a.doctorId === dto.doctorId &&
            ['SCHEDULED', 'CONFIRMED', 'CHECKED_IN'].includes(a.status) &&
            appointmentsOverlap(a.startAt, a.endAt, start, end)
        );
        if (conflict) {
          throw new ConflictError('Doctor already has an overlapping appointment during this time slot.', 'APPOINTMENT_OVERLAP');
        }

        const nowIso = new Date().toISOString();
        const appt = {
          id: crypto.randomUUID(),
          organizationId: actor.organizationId,
          clinicId: clinic.id,
          doctorId: dto.doctorId,
          patientId: patient.id,
          startAt: start.toISOString(),
          endAt: end.toISOString(),
          durationMinutes,
          status: 'SCHEDULED',
          source: dto.source || 'FRONT_DESK',
          note: dto.note || '',
          secondaryNote: dto.secondaryNote || '',
          voucherNumber: dto.voucherNumber || '',
          memo: dto.memo || '',
          createdBy: actor.userId,
          createdAt: nowIso,
          updatedAt: nowIso,
          version: 1
        };

        state.appointments.push(appt);
        invalidateBitmapCache(appt.doctorId);

        // Schedule default reminder job tied to appointmentVersion = 1
        state.appointmentReminders.push({
          id: crypto.randomUUID(),
          appointmentId: appt.id,
          clinicId: clinic.id,
          channel: patient.email ? 'EMAIL' : 'SMS',
          scheduledAt: new Date(Math.max(Date.now(), start.getTime() - 24 * 3600 * 1000)).toISOString(),
          appointmentVersion: appt.version,
          status: 'PENDING',
          idempotencyKey: `rem:${appt.id}:v${appt.version}`,
          sentAt: null
        });

        recordAudit(state, { actor, clinicId: clinic.id, action: 'APPOINTMENT_CREATED', resourceType: 'APPOINTMENT', resourceId: appt.id });
        emit(ClinicEvent.APPOINTMENT_CREATED, clinic.id, { appointmentId: appt.id });
        saveIdempotency(state, 'appt.create', idempotencyKey, appt);
        return appt;
      });
    },

    async updateAppointment(actor, appointmentId, dto) {
      return store.runInTransaction((state, emit) => {
        const appt = state.appointments.find((a) => a.id === appointmentId && a.organizationId === actor.organizationId);
        if (!appt) throw new NotFoundError('Appointment not found.');
        assertPermission(state, actor, 'appointments.update', {
          organizationId: actor.organizationId,
          clinicId: appt.clinicId,
          doctorId: appt.doctorId,
          category: 'PATIENT'
        });

        assertExpectedVersion('Appointment', appt.version, dto.expectedVersion ?? dto.version);
        const clinic = state.clinics.find((c) => c.id === appt.clinicId);
        const newDoctorId = dto.doctorId || appt.doctorId;
        const newDuration = dto.durationMinutes !== undefined
          ? resolveDurationMinutes(dto.durationMinutes, clinic?.slotMinutes || 15)
          : appt.durationMinutes;
        const newStart = dto.startAt ? new Date(dto.startAt) : new Date(appt.startAt);
        const newEnd = dto.endAt ? new Date(dto.endAt) : new Date(newStart.getTime() + newDuration * 60000);
        const newStatus = dto.status || appt.status;

        if (['SCHEDULED', 'CONFIRMED', 'CHECKED_IN'].includes(newStatus)) {
          const conflict = state.appointments.find(
            (a) =>
              a.id !== appt.id &&
              a.organizationId === actor.organizationId &&
              a.doctorId === newDoctorId &&
              ['SCHEDULED', 'CONFIRMED', 'CHECKED_IN'].includes(a.status) &&
              appointmentsOverlap(a.startAt, a.endAt, newStart, newEnd)
          );
          if (conflict) {
            throw new ConflictError('Rescheduled time overlaps with an existing doctor appointment.', 'APPOINTMENT_OVERLAP');
          }
        }

        const timeOrStatusChanged =
          newStart.toISOString() !== new Date(appt.startAt).toISOString() ||
          newStatus !== appt.status ||
          newDoctorId !== appt.doctorId;

        appt.doctorId = newDoctorId;
        appt.startAt = newStart.toISOString();
        appt.endAt = newEnd.toISOString();
        appt.durationMinutes = newDuration;
        appt.status = newStatus;
        if (dto.note !== undefined) appt.note = dto.note;
        if (dto.secondaryNote !== undefined) appt.secondaryNote = dto.secondaryNote;
        if (dto.memo !== undefined) appt.memo = dto.memo;
        if (dto.voucherNumber !== undefined) appt.voucherNumber = dto.voucherNumber;
        if (timeOrStatusChanged) appt.version += 1;
        appt.updatedAt = new Date().toISOString();

        // Schedule updated reminder version if rescheduled and still active
        if (timeOrStatusChanged && ['SCHEDULED', 'CONFIRMED'].includes(appt.status)) {
          state.appointmentReminders.push({
            id: crypto.randomUUID(),
            appointmentId: appt.id,
            clinicId: appt.clinicId,
            channel: 'SMS',
            scheduledAt: new Date(Math.max(Date.now(), newStart.getTime() - 24 * 3600 * 1000)).toISOString(),
            appointmentVersion: appt.version,
            status: 'PENDING',
            idempotencyKey: `rem:${appt.id}:v${appt.version}`,
            sentAt: null
          });
        }

        recordAudit(state, { actor, clinicId: appt.clinicId, action: 'APPOINTMENT_UPDATED', resourceType: 'APPOINTMENT', resourceId: appt.id });
        invalidateBitmapCache(appt.doctorId);
        emit(ClinicEvent.APPOINTMENT_UPDATED, appt.clinicId, { appointmentId: appt.id });
        return appt;
      });
    },

    // ========================================================================
    // QUEUE MANAGEMENT ENGINE (Section 13)
    // ========================================================================
    listQueue(actor, { clinicId, doctorId, includeCompleted = false, businessDate = null }) {
      return store.read((state) => {
        assertPermission(state, actor, 'queue.read', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        const clinic = state.clinics.find((c) => c.id === clinicId);
        const targetDate = businessDate || getClinicBusinessDate(new Date(), clinic?.timezone || 'Asia/Hong_Kong');
        const pq = new StablePriorityQueue();
        const filtered = state.queueEntries.filter((q) => {
          if (q.clinicId !== clinicId || q.businessDate !== targetDate) return false;
          if (doctorId && doctorId !== 'ALL' && q.doctorId !== doctorId) return false;
          if (!includeCompleted && ['COMPLETED', 'CANCELLED', 'LEFT_CLINIC'].includes(q.status)) return false;
          return true;
        });
        for (const q of filtered) {
          const appt = q.appointmentId ? state.appointments.find((a) => a.id === q.appointmentId) : null;
          pq.insert({
            ...q,
            scheduledAtMs: appt ? new Date(appt.startAt).getTime() : 0,
            arrivedAtMs: new Date(q.arrivedAt).getTime()
          });
        }
        const ordered = pq.toSortedArray();
        let waitingIdx = 0;
        return ordered.map((q) => {
          const p = state.patients.find((pt) => pt.id === q.patientId);
          const d = state.doctors.find((dr) => dr.id === q.doctorId);
          const appt = q.appointmentId ? state.appointments.find((a) => a.id === q.appointmentId) : null;
          const isWaiting = q.status === 'WAITING' || q.status === 'CALLING';
          const waitEst = isWaiting
            ? waitEstimator.estimateRange({ clinicId, doctorId: q.doctorId || 'ALL' }, waitingIdx++)
            : null;
          return toPatientQueueSummary(q, p, d, appt, waitEst?.display || null);
        });
      });
    },

    async checkInPatient(actor, dto, idempotencyKey = null) {
      return store.runInTransaction((state, emit) => {
        const cached = checkIdempotency(state, 'queue.checkin', idempotencyKey);
        if (cached) return cached;

        assertPermission(state, actor, 'queue.checkin', {
          organizationId: actor.organizationId,
          clinicId: dto.clinicId,
          doctorId: dto.doctorId || null,
          category: 'PATIENT'
        });

        const clinic = state.clinics.find((c) => c.id === dto.clinicId);
        if (!clinic) throw new NotFoundError('Clinic not found.');
        const patient = state.patients.find((p) => p.id === dto.patientId && p.organizationId === actor.organizationId);
        if (!patient) throw new NotFoundError('Patient not found.');

        let appt = null;
        if (dto.appointmentId) {
          appt = state.appointments.find((a) => a.id === dto.appointmentId);
          if (!appt) throw new NotFoundError('Appointment not found.');
          if (appt.patientId !== patient.id || appt.clinicId !== clinic.id) {
            throw new HttpError(400, 'APPOINTMENT_MISMATCH', 'Appointment does not belong to selected patient or clinic.');
          }
          if (appt.status === 'CANCELLED') {
            throw new ConflictError('Cancelled appointment cannot be checked in.');
          }
          if (state.queueEntries.some((q) => q.appointmentId === appt.id && q.status !== 'CANCELLED')) {
            throw new ConflictError('Appointment has already been checked in.', 'DUPLICATE_CHECKIN');
          }
          appt.status = 'CHECKED_IN';
          appt.updatedAt = new Date().toISOString();
        }

        const businessDate = dto.businessDate || getClinicBusinessDate(new Date(), clinic.timezone);
        const counterKey = `${clinic.id}:${businessDate}`;
        const nextNumber = (state.queueCounters[counterKey] || 0) + 1;
        state.queueCounters[counterKey] = nextNumber;

        const entry = {
          id: crypto.randomUUID(),
          organizationId: actor.organizationId,
          clinicId: clinic.id,
          doctorId: dto.doctorId || appt?.doctorId || patient.primaryDoctorId || null,
          patientId: patient.id,
          appointmentId: appt?.id || null,
          businessDate,
          queueNumber: nextNumber,
          source: appt ? 'APPOINTMENT' : (dto.source || 'WALK_IN'),
          note: dto.note ?? appt?.note ?? '',
          durationMinutes: resolveDurationMinutes(dto.durationMinutes ?? appt?.durationMinutes ?? clinic.slotMinutes, clinic.slotMinutes),
          voucherNumber: dto.voucherNumber ?? appt?.voucherNumber ?? '',
          memo: dto.memo ?? appt?.memo ?? '',
          status: 'WAITING',
          billingStatus: 'NOT_REQUIRED',
          dispensingStatus: 'NOT_REQUIRED',
          laboratoryStatus: 'NOT_REQUIRED',
          arrivedAt: new Date().toISOString(),
          completedAt: null
        };

        state.queueEntries.push(entry);
        state.notifications.unshift({
          id: crypto.randomUUID(),
          clinicId: clinic.id,
          category: '新隊列',
          title: `新輪候病人 #${String(nextNumber).padStart(3, '0')}`,
          body: `${patient.patientCode} ${patient.chineseName || patient.englishName} 已登記輪候。`,
          createdAt: entry.arrivedAt
        });

        recordAudit(state, { actor, clinicId: clinic.id, action: 'QUEUE_CHECKED_IN', resourceType: 'QUEUE', resourceId: entry.id });
        emit(ClinicEvent.QUEUE_CREATED, clinic.id, { queueEntryId: entry.id });
        saveIdempotency(state, 'queue.checkin', idempotencyKey, entry);
        return entry;
      });
    },

    async updateQueueState(actor, queueEntryId, action, payload = {}) {
      return store.runInTransaction((state, emit) => {
        const entry = state.queueEntries.find((q) => q.id === queueEntryId && q.organizationId === actor.organizationId);
        if (!entry) throw new NotFoundError('Queue entry not found.');
        const perm = action === 'complete' ? 'queue.complete' : 'queue.update';
        assertPermission(state, actor, perm, {
          organizationId: actor.organizationId,
          clinicId: entry.clinicId,
          doctorId: entry.doctorId,
          category: 'PATIENT'
        });

        if (action === 'call') {
          if (!canTransitionQueueStatus(entry.status, 'CALLING')) throw new ConflictError(`Cannot call queue from status ${entry.status}.`);
          entry.status = 'CALLING';
        } else if (action === 'start-consultation') {
          if (!canTransitionQueueStatus(entry.status, 'IN_CONSULTATION')) throw new ConflictError(`Cannot start consultation from ${entry.status}.`);
          entry.status = 'IN_CONSULTATION';
        } else if (action === 'post-consultation') {
          entry.status = 'POST_CONSULTATION';
        } else if (action === 'complete-task') {
          const { task } = payload;
          if (task === 'billing') entry.billingStatus = 'COMPLETED';
          if (task === 'dispensing') entry.dispensingStatus = 'COMPLETED';
          if (task === 'laboratory') entry.laboratoryStatus = 'COMPLETED';
        } else if (action === 'complete') {
          if (!canCompleteQueue(entry)) {
            throw new ConflictError('Cannot complete queue entry while consultation or downstream tasks (billing, dispensing, lab) remain pending.', 'QUEUE_TASKS_INCOMPLETE');
          }
          entry.status = 'COMPLETED';
          entry.completedAt = new Date().toISOString();
          if (entry.appointmentId) {
            const appt = state.appointments.find((a) => a.id === entry.appointmentId);
            if (appt) appt.status = 'COMPLETED';
          }
        } else if (action === 'cancel') {
          if (!canTransitionQueueStatus(entry.status, 'CANCELLED')) throw new ConflictError(`Cannot cancel queue in ${entry.status} state.`);
          entry.status = 'CANCELLED';
        } else if (action === 'memo') {
          if (payload.memo !== undefined) entry.memo = payload.memo;
          if (payload.note !== undefined) entry.note = payload.note;
          if (payload.durationMinutes !== undefined) entry.durationMinutes = Number(payload.durationMinutes) || 15;
        }

        recordAudit(state, { actor, clinicId: entry.clinicId, action: `QUEUE_${action.toUpperCase()}`, resourceType: 'QUEUE', resourceId: entry.id });
        emit(action === 'complete' ? ClinicEvent.QUEUE_COMPLETED : ClinicEvent.QUEUE_UPDATED, entry.clinicId, { queueEntryId: entry.id });
        return entry;
      });
    },

    // ========================================================================
    // CONSULTATION & VERSIONED EMR ENGINE (Section 15)
    // ========================================================================
    listConsultations(actor, { clinicId, patientId, doctorId }) {
      return store.read((state) => {
        const targetClinic = clinicId || [...actor.clinicIds][0];
        anomalyMonitor.increment('medical_record_retrievals', 1);
        assertPermission(state, actor, 'consultations.read', {
          organizationId: actor.organizationId,
          clinicId: targetClinic,
          doctorId: doctorId || null,
          category: 'MEDICAL'
        });

        return state.consultations
          .filter((c) => {
            if (c.organizationId !== actor.organizationId) return false;
            if (clinicId && c.clinicId !== clinicId) return false;
            if (patientId && c.patientId !== patientId) return false;
            if (doctorId && doctorId !== 'ALL' && c.doctorId !== doctorId) return false;
            return actor.clinicIds.has(c.clinicId);
          })
          .map((c) => {
            const p = state.patients.find((pt) => pt.id === c.patientId);
            const d = state.doctors.find((dr) => dr.id === c.doctorId);
            const versions = state.consultationVersions.filter((v) => v.consultationId === c.id).sort((a, b) => a.versionNumber - b.versionNumber);
            return {
              ...c,
              patientCode: p?.patientCode || '',
              patientName: p?.chineseName || p?.englishName || '',
              patientAllergies: p?.allergies || [],
              doctorName: d?.nameEn || '',
              versions
            };
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });
    },

    async createOrSaveDraftConsultation(actor, dto) {
      return store.runInTransaction((state, emit) => {
        assertPermission(state, actor, 'consultations.create', {
          organizationId: actor.organizationId,
          clinicId: dto.clinicId,
          doctorId: dto.doctorId,
          category: 'MEDICAL'
        });

        const nowIso = new Date().toISOString();
        if (dto.id) {
          const existing = state.consultations.find((c) => c.id === dto.id && c.organizationId === actor.organizationId);
          if (!existing) throw new NotFoundError('Consultation not found.');
          if (existing.status !== 'DRAFT') {
            throw new ConflictError('Finalized medical records cannot be overwritten. Submit an authorized amendment instead.', 'CONSULTATION_LOCKED');
          }
          existing.presentingComplaint = dto.presentingComplaint ?? existing.presentingComplaint;
          existing.medicalHistory = dto.medicalHistory ?? existing.medicalHistory;
          existing.examination = dto.examination ?? existing.examination;
          existing.assessment = dto.assessment ?? existing.assessment;
          existing.treatmentPlan = dto.treatmentPlan ?? existing.treatmentPlan;
          existing.diagnoses = dto.diagnoses ?? existing.diagnoses;
          existing.updatedAt = nowIso;
          recordAudit(state, { actor, clinicId: existing.clinicId, action: 'CONSULTATION_DRAFT_SAVED', resourceType: 'CONSULTATION', resourceId: existing.id });
          return existing;
        }

        const consult = {
          id: crypto.randomUUID(),
          organizationId: actor.organizationId,
          clinicId: dto.clinicId,
          doctorId: dto.doctorId || actor.linkedDoctorId || state.doctors[0].id,
          patientId: dto.patientId,
          queueEntryId: dto.queueEntryId || null,
          status: 'DRAFT',
          presentingComplaint: dto.presentingComplaint || '',
          medicalHistory: dto.medicalHistory || '',
          examination: dto.examination || '',
          assessment: dto.assessment || '',
          treatmentPlan: dto.treatmentPlan || '',
          diagnoses: dto.diagnoses || [],
          prescriptionIds: [],
          laboratoryOrderIds: [],
          documentIds: [],
          version: 0,
          createdAt: nowIso,
          finalizedAt: null,
          updatedAt: nowIso
        };

        if (consult.queueEntryId) {
          const q = state.queueEntries.find((qe) => qe.id === consult.queueEntryId);
          if (q && (q.status === 'WAITING' || q.status === 'CALLING')) {
            q.status = 'IN_CONSULTATION';
            emit(ClinicEvent.QUEUE_UPDATED, consult.clinicId, { queueEntryId: q.id });
          }
        }

        state.consultations.push(consult);
        recordAudit(state, { actor, clinicId: consult.clinicId, action: 'CONSULTATION_STARTED', resourceType: 'CONSULTATION', resourceId: consult.id });
        return consult;
      });
    },

    async finalizeConsultation(actor, consultationId, dto = {}) {
      return store.runInTransaction((state, emit) => {
        const consult = state.consultations.find((c) => c.id === consultationId && c.organizationId === actor.organizationId);
        if (!consult) throw new NotFoundError('Consultation not found.');
        assertPermission(state, actor, 'consultations.finalize', {
          organizationId: actor.organizationId,
          clinicId: consult.clinicId,
          doctorId: consult.doctorId,
          category: 'MEDICAL'
        });

        if (consult.status !== 'DRAFT') {
          throw new ConflictError('Consultation is already finalized.', 'CONSULTATION_ALREADY_FINALIZED');
        }

        if (dto.presentingComplaint !== undefined) consult.presentingComplaint = dto.presentingComplaint;
        if (dto.medicalHistory !== undefined) consult.medicalHistory = dto.medicalHistory;
        if (dto.examination !== undefined) consult.examination = dto.examination;
        if (dto.assessment !== undefined) consult.assessment = dto.assessment;
        if (dto.treatmentPlan !== undefined) consult.treatmentPlan = dto.treatmentPlan;
        if (dto.diagnoses !== undefined) consult.diagnoses = dto.diagnoses;

        if (!String(consult.presentingComplaint || '').trim() && !String(consult.assessment || '').trim()) {
          throw new HttpError(400, 'INCOMPLETE_CLINICAL_RECORD', 'Presenting complaint or clinical assessment is required before finalization.');
        }

        const nowIso = new Date().toISOString();
        consult.status = 'FINALIZED';
        consult.version = 1;
        consult.finalizedAt = nowIso;
        consult.updatedAt = nowIso;

        state.consultationVersions.push({
          id: crypto.randomUUID(),
          consultationId: consult.id,
          versionNumber: 1,
          presentingComplaint: consult.presentingComplaint,
          medicalHistory: consult.medicalHistory,
          examination: consult.examination,
          assessment: consult.assessment,
          treatmentPlan: consult.treatmentPlan,
          amendmentReason: 'Original finalized record',
          authorId: actor.userId,
          recordedAt: nowIso
        });

        // Create prescription if supplied
        let createdPrescription = null;
        if (Array.isArray(dto.prescriptionItems) && dto.prescriptionItems.length > 0) {
          createdPrescription = {
            id: crypto.randomUUID(),
            consultationId: consult.id,
            clinicId: consult.clinicId,
            doctorId: consult.doctorId,
            patientId: consult.patientId,
            status: 'ACTIVE',
            items: dto.prescriptionItems.map((it) => ({
              id: crypto.randomUUID(),
              inventoryItemId: it.inventoryItemId,
              drugName: it.drugName,
              dosage: it.dosage || '1 tab',
              frequency: it.frequency || 'BD',
              durationDays: Number(it.durationDays || 7),
              quantity: Number(it.quantity || 1),
              instructions: it.instructions || ''
            })),
            notes: dto.prescriptionNotes || '',
            createdAt: nowIso
          };
          state.prescriptions.push(createdPrescription);
          consult.prescriptionIds.push(createdPrescription.id);
        }

        // Create lab order if supplied
        let createdLabOrder = null;
        if (Array.isArray(dto.labItems) && dto.labItems.length > 0) {
          createdLabOrder = {
            id: crypto.randomUUID(),
            consultationId: consult.id,
            clinicId: consult.clinicId,
            doctorId: consult.doctorId,
            patientId: consult.patientId,
            laboratoryName: dto.laboratoryName || 'PathLab Diagnostics HK',
            items: dto.labItems,
            status: 'ORDERED',
            resultSummary: '',
            orderedAt: nowIso
          };
          state.labOrders.push(createdLabOrder);
          consult.laboratoryOrderIds.push(createdLabOrder.id);
        }

        // Generate draft billable invoice if billItems supplied
        let draftInvoice = null;
        if (Array.isArray(dto.billItems) && dto.billItems.length > 0) {
          const summary = calculateInvoice(dto.billItems, 0n, 0n, 0n);
          state.invoiceSequence += 1;
          const clinic = state.clinics.find((c) => c.id === consult.clinicId);
          draftInvoice = {
            id: crypto.randomUUID(),
            organizationId: actor.organizationId,
            invoiceNumber: `INV-${clinic?.code || 'CNS'}-${String(state.invoiceSequence).padStart(6, '0')}`,
            clinicId: consult.clinicId,
            doctorId: consult.doctorId,
            patientId: consult.patientId,
            consultationId: consult.id,
            queueEntryId: consult.queueEntryId,
            status: 'DRAFT',
            items: dto.billItems.map((it) => ({
              id: crypto.randomUUID(),
              category: it.category || 'Consultation',
              description: it.description,
              quantity: Number(it.quantity),
              unitPriceCents: Number(it.unitPriceCents),
              lineTotalCents: Number(BigInt(it.quantity) * BigInt(it.unitPriceCents))
            })),
            subtotalCents: Number(summary.subtotalCents),
            discountCents: 0,
            creditCents: 0,
            totalCents: Number(summary.totalCents),
            paidCents: 0,
            outstandingCents: Number(summary.outstandingCents),
            voidReason: null,
            issuedAt: null,
            createdAt: nowIso
          };
          state.invoices.push(draftInvoice);
          emit(ClinicEvent.BILL_CREATED, consult.clinicId, { invoiceId: draftInvoice.id });
        }

        // Update linked queue entry tasks
        if (consult.queueEntryId) {
          const q = state.queueEntries.find((qe) => qe.id === consult.queueEntryId);
          if (q) {
            q.status = 'POST_CONSULTATION';
            q.billingStatus = draftInvoice ? 'PENDING' : 'NOT_REQUIRED';
            q.dispensingStatus = createdPrescription ? 'PENDING' : 'NOT_REQUIRED';
            q.laboratoryStatus = createdLabOrder ? 'PENDING' : 'NOT_REQUIRED';
            emit(ClinicEvent.QUEUE_UPDATED, consult.clinicId, { queueEntryId: q.id });
          }
        }

        recordAudit(state, { actor, clinicId: consult.clinicId, action: 'CONSULTATION_FINALIZED', resourceType: 'CONSULTATION', resourceId: consult.id });
        return { consultation: consult, prescription: createdPrescription, labOrder: createdLabOrder, draftInvoice };
      });
    },

    async amendConsultation(actor, consultationId, dto) {
      return store.runInTransaction((state) => {
        const consult = state.consultations.find((c) => c.id === consultationId && c.organizationId === actor.organizationId);
        if (!consult) throw new NotFoundError('Consultation not found.');
        assertPermission(state, actor, 'consultations.amend', {
          organizationId: actor.organizationId,
          clinicId: consult.clinicId,
          doctorId: consult.doctorId,
          category: 'MEDICAL'
        });

        if (consult.status === 'DRAFT') {
          throw new HttpError(400, 'NOT_FINALIZED', 'Draft records can be edited directly until finalized.');
        }
        assertExpectedVersion('Consultation', consult.version, dto.expectedVersion);
        anomalyMonitor.increment('medical_amendments', 1);

        const settings = resolveSettings(state.systemSettings[actor.organizationId] || {});
        if (settings.medicalRecordEditPolicy === 'LOCKED') {
          throw new ForbiddenError('System medicalRecordEditPolicy is set to LOCKED (0); post-finalization edits are disabled.');
        }
        if (settings.medicalRecordEditPolicy === 'WITHIN_24_HOURS' && consult.finalizedAt) {
          const elapsedMs = Date.now() - new Date(consult.finalizedAt).getTime();
          if (elapsedMs > 24 * 3600 * 1000) {
            throw new ForbiddenError('24-hour medical record amendment window has expired.');
          }
        }

        const reason = String(dto.reason || '').trim();
        if (!reason) {
          throw new HttpError(400, 'AMENDMENT_REASON_REQUIRED', 'An explicit amendment reason is mandatory.');
        }

        if (dto.presentingComplaint !== undefined) consult.presentingComplaint = dto.presentingComplaint;
        if (dto.medicalHistory !== undefined) consult.medicalHistory = dto.medicalHistory;
        if (dto.examination !== undefined) consult.examination = dto.examination;
        if (dto.assessment !== undefined) consult.assessment = dto.assessment;
        if (dto.treatmentPlan !== undefined) consult.treatmentPlan = dto.treatmentPlan;
        if (dto.diagnoses !== undefined) consult.diagnoses = dto.diagnoses;

        consult.status = 'AMENDED';
        consult.version += 1;
        consult.updatedAt = new Date().toISOString();

        const newVersion = {
          id: crypto.randomUUID(),
          consultationId: consult.id,
          versionNumber: consult.version,
          presentingComplaint: consult.presentingComplaint,
          medicalHistory: consult.medicalHistory,
          examination: consult.examination,
          assessment: consult.assessment,
          treatmentPlan: consult.treatmentPlan,
          amendmentReason: reason,
          authorId: actor.userId,
          recordedAt: consult.updatedAt
        };
        state.consultationVersions.push(newVersion);

        recordAudit(state, {
          actor,
          clinicId: consult.clinicId,
          action: 'CONSULTATION_AMENDED',
          resourceType: 'CONSULTATION',
          resourceId: consult.id,
          reason
        });

        return {
          ...consult,
          versions: state.consultationVersions
            .filter((v) => v.consultationId === consult.id)
            .sort((a, b) => a.versionNumber - b.versionNumber)
        };
      });
    },

    // ========================================================================
    // SHARED INVENTORY ENGINE: PHARMACY & WAREHOUSE (Sections 16 & 17)
    // ========================================================================
    listInventory(actor, { clinicId, domain = 'PHARMACY', keyword = '', includeInactive = false, dangerousOnly = false, reorderOnly = false }) {
      return store.read((state) => {
        const perm = domain === 'WAREHOUSE' ? 'warehouse.read' : 'pharmacy.read';
        assertPermission(state, actor, perm, { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });

        const term = normalizeSearchTerm(keyword).toLowerCase();
        const rows = state.inventoryItems
          .filter((item) => {
            if (item.organizationId !== actor.organizationId) return false;
            if (domain === 'PHARMACY' && item.type !== 'DRUG') return false;
            if (domain === 'WAREHOUSE' && item.type === 'DRUG') return false;
            if (!includeInactive && !item.active) return false;
            if (dangerousOnly && !item.drugDetails?.dangerousDrug) return false;
            if (term && !item.name.toLowerCase().includes(term) && !item.code.toLowerCase().includes(term)) return false;
            return true;
          })
          .map((item) => {
            const batches = state.stockBatches
              .filter((b) => b.clinicId === clinicId && b.inventoryItemId === item.id)
              .sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'));
            const stockOnHand = batches.reduce((s, b) => s + b.quantityAvailable, 0);
            const ledgerBalance = state.stockMovements
              .filter((m) => m.clinicId === clinicId && m.inventoryItemId === item.id)
              .reduce((s, m) => s + m.signedQuantity, 0);
            const totalCostCents = Number(BigInt(Math.max(0, stockOnHand)) * BigInt(item.unitCostCents));
            const totalSellingCents = Number(BigInt(Math.max(0, stockOnHand)) * BigInt(item.unitSellingCents));
            const status = getStockStatus(stockOnHand, item.reorderLevel);
            return {
              ...item,
              stockOnHand,
              ledgerBalance,
              reconciled: stockOnHand === ledgerBalance,
              totalCostCents,
              totalSellingCents,
              status,
              batches
            };
          })
          .filter((row) => !reorderOnly || row.status !== 'NORMAL');

        const grandTotalCostCents = rows.reduce((s, r) => s + r.totalCostCents, 0);
        return { items: rows, grandTotalCostCents };
      });
    },

    async saveInventoryItem(actor, dto) {
      return store.runInTransaction((state) => {
        const domain = dto.type === 'DRUG' ? 'PHARMACY' : 'WAREHOUSE';
        const perm = domain === 'WAREHOUSE' ? 'warehouse.manage' : 'pharmacy.manage';
        const clinicId = dto.clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, perm, { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });

        if (dto.id) {
          const item = state.inventoryItems.find((i) => i.id === dto.id && i.organizationId === actor.organizationId);
          if (!item) throw new NotFoundError('Inventory item not found.');
          if (dto.name !== undefined) item.name = dto.name;
          if (dto.unit !== undefined) item.unit = dto.unit;
          if (dto.reorderLevel !== undefined) item.reorderLevel = Number(dto.reorderLevel);
          if (dto.unitCostCents !== undefined) item.unitCostCents = Number(dto.unitCostCents);
          if (dto.unitSellingCents !== undefined) item.unitSellingCents = Number(dto.unitSellingCents);
          if (dto.active !== undefined) item.active = Boolean(dto.active);
          if (item.type === 'DRUG' && dto.drugDetails) {
            item.drugDetails = { ...item.drugDetails, ...dto.drugDetails };
          }
          recordAudit(state, { actor, clinicId, action: 'INVENTORY_ITEM_UPDATED', resourceType: 'INVENTORY', resourceId: item.id });
          return item;
        }

        const item = {
          id: crypto.randomUUID(),
          organizationId: actor.organizationId,
          type: dto.type || 'DRUG',
          code: dto.code || `ITM-${Date.now().toString().slice(-6)}`,
          name: String(dto.name || '').trim(),
          unit: dto.unit || (dto.type === 'DRUG' ? 'TAB' : 'BOX'),
          reorderLevel: Number(dto.reorderLevel ?? 10),
          unitCostCents: Number(dto.unitCostCents ?? 0),
          unitSellingCents: Number(dto.unitSellingCents ?? 0),
          active: dto.active !== false,
          drugDetails: dto.type === 'DRUG'
            ? {
                genericName: dto.drugDetails?.genericName || '',
                brandName: dto.drugDetails?.brandName || '',
                strength: dto.drugDetails?.strength || '',
                dosageForm: dto.drugDetails?.dosageForm || 'Tablet',
                dangerousDrug: Boolean(dto.drugDetails?.dangerousDrug),
                requiresExpiryTracking: dto.drugDetails?.requiresExpiryTracking !== false
              }
            : null
        };
        if (!item.name) throw new HttpError(400, 'NAME_REQUIRED', 'Item name is required.');
        state.inventoryItems.push(item);
        recordAudit(state, { actor, clinicId, action: 'INVENTORY_ITEM_CREATED', resourceType: 'INVENTORY', resourceId: item.id });
        return item;
      });
    },

    async stockIn(actor, dto, idempotencyKey = null) {
      return store.runInTransaction((state) => {
        const cached = checkIdempotency(state, 'inv.stockin', idempotencyKey);
        if (cached) return cached;

        const item = state.inventoryItems.find((i) => i.id === dto.inventoryItemId && i.organizationId === actor.organizationId);
        if (!item) throw new NotFoundError('Inventory item not found.');
        const perm = item.type === 'DRUG' ? 'pharmacy.stock_in' : 'warehouse.stock_in';
        assertPermission(state, actor, perm, { organizationId: actor.organizationId, clinicId: dto.clinicId, category: 'GENERAL' });

        const qty = Number(dto.quantity);
        const unitCostCents = Number(dto.unitCostCents ?? item.unitCostCents);
        if (!Number.isSafeInteger(qty) || qty <= 0 || unitCostCents < 0) {
          throw new HttpError(400, 'INVALID_STOCK_IN', 'Positive integer quantity and non-negative unit cost required.');
        }

        const currentStock = state.stockBatches
          .filter((b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id)
          .reduce((s, b) => s + b.quantityAvailable, 0);

        // Update weighted-average cost (Section 17.5)
        item.unitCostCents = Number(
          calculateWeightedAverageCostCents(currentStock, item.unitCostCents, qty, unitCostCents)
        );

        const nowIso = new Date().toISOString();
        const batchNumber = String(dto.batchNumber || `B-${Date.now().toString().slice(-6)}`).trim();
        let batch = state.stockBatches.find(
          (b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id && b.batchNumber === batchNumber
        );
        if (batch) {
          batch.quantityAvailable += qty;
          batch.unitCostCents = unitCostCents;
        } else {
          batch = {
            id: crypto.randomUUID(),
            inventoryItemId: item.id,
            clinicId: dto.clinicId,
            batchNumber,
            expiryDate: dto.expiryDate || '2028-12-31',
            quantityAvailable: qty,
            unitCostCents,
            receivedAt: nowIso
          };
          state.stockBatches.push(batch);
        }

        const movement = {
          id: crypto.randomUUID(),
          clinicId: dto.clinicId,
          inventoryItemId: item.id,
          batchId: batch.id,
          movementType: dto.movementType || 'PURCHASE',
          signedQuantity: qty,
          unitCostCents,
          referenceType: 'STOCK_IN',
          referenceId: batch.id,
          reason: dto.reason || 'Stock received',
          actorId: actor.userId,
          occurredAt: nowIso
        };
        state.stockMovements.push(movement);

        if (item.drugDetails?.dangerousDrug) {
          const ddBalance = state.stockBatches
            .filter((b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id)
            .reduce((s, b) => s + b.quantityAvailable, 0);
          state.controlledDrugEntries.push({
            id: crypto.randomUUID(),
            clinicId: dto.clinicId,
            inventoryItemId: item.id,
            patientId: null,
            doctorId: null,
            movementType: 'STOCK_IN',
            signedQuantity: qty,
            runningBalance: ddBalance,
            batchNumber: batch.batchNumber,
            recordedBy: actor.userId,
            recordedAt: nowIso
          });
        }

        recordAudit(state, { actor, clinicId: dto.clinicId, action: 'INVENTORY_STOCK_IN', resourceType: 'INVENTORY', resourceId: item.id });
        const res = { item, batch, movement };
        saveIdempotency(state, 'inv.stockin', idempotencyKey, res);
        return res;
      });
    },

    async stockOut(actor, dto, idempotencyKey = null) {
      return store.runInTransaction((state, emit) => {
        const cached = checkIdempotency(state, 'inv.stockout', idempotencyKey);
        if (cached) return cached;

        const item = state.inventoryItems.find((i) => i.id === dto.inventoryItemId && i.organizationId === actor.organizationId);
        if (!item) throw new NotFoundError('Inventory item not found.');
        const perm = dto.isDispense
          ? 'dispensing.process'
          : (item.type === 'DRUG' ? 'pharmacy.stock_out' : 'warehouse.stock_out');
        assertPermission(state, actor, perm, { organizationId: actor.organizationId, clinicId: dto.clinicId, category: 'GENERAL' });

        const qty = Number(dto.quantity);
        if (!Number.isSafeInteger(qty) || qty <= 0) {
          throw new HttpError(400, 'INVALID_QUANTITY', 'Quantity must be a positive integer.');
        }

        const clinic = state.clinics.find((c) => c.id === dto.clinicId);
        const refDate = dto.referenceDate || getClinicBusinessDate(new Date(), clinic?.timezone || 'Asia/Hong_Kong');

        const clinicBatches = state.stockBatches
          .filter((b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id)
          .map((b) => ({
            id: b.id,
            batchNumber: b.batchNumber,
            expiryDate: b.expiryDate,
            receivedAt: b.receivedAt,
            unitCostCents: b.unitCostCents,
            available: b.quantityAvailable
          }));

        let allocations;
        try {
          allocations = allocateTransactionalFEFO(sortForDeterministicLock(state.stockBatches.filter((b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id)), qty, { clinicId: dto.clinicId, referenceDate: refDate });
        } catch (err) {
          if (err.code === 'INSUFFICIENT_STOCK') {
            throw new ConflictError(`Insufficient non-expired stock for ${item.name}.`, 'INSUFFICIENT_STOCK');
          }
          throw err;
        }

        const nowIso = new Date().toISOString();
        const movements = [];
        for (const alloc of allocations) {
          const targetBatch = state.stockBatches.find((b) => b.id === alloc.batchId);
          if (!targetBatch || targetBatch.quantityAvailable < alloc.quantity) {
            throw new ConflictError('Concurrent stock deduction conflict.', 'INSUFFICIENT_STOCK');
          }
          targetBatch.quantityAvailable -= alloc.quantity;

          const mv = {
            id: crypto.randomUUID(),
            clinicId: dto.clinicId,
            inventoryItemId: item.id,
            batchId: targetBatch.id,
            movementType: dto.isDispense ? 'DISPENSE' : (dto.movementType || 'STOCK_OUT'),
            signedQuantity: -alloc.quantity,
            unitCostCents: targetBatch.unitCostCents,
            referenceType: dto.referenceType || 'STOCK_OUT',
            referenceId: dto.referenceId || null,
            reason: dto.reason || (dto.isDispense ? 'Patient medication dispensed' : 'Clinic stock out'),
            actorId: actor.userId,
            occurredAt: nowIso
          };
          state.stockMovements.push(mv);
          movements.push(mv);

          if (item.drugDetails?.dangerousDrug) {
            const ddBalance = state.stockBatches
              .filter((b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id)
              .reduce((s, b) => s + b.quantityAvailable, 0);
            state.controlledDrugEntries.push({
              id: crypto.randomUUID(),
              clinicId: dto.clinicId,
              inventoryItemId: item.id,
              patientId: dto.patientId || null,
              doctorId: dto.doctorId || null,
              movementType: dto.isDispense ? 'DISPENSE' : 'STOCK_OUT',
              signedQuantity: -alloc.quantity,
              runningBalance: ddBalance,
              batchNumber: targetBatch.batchNumber,
              recordedBy: actor.userId,
              recordedAt: nowIso
            });
          }
        }

        const remainingTotal = state.stockBatches
          .filter((b) => b.clinicId === dto.clinicId && b.inventoryItemId === item.id)
          .reduce((s, b) => s + b.quantityAvailable, 0);
        if (remainingTotal <= item.reorderLevel) {
          emit(ClinicEvent.STOCK_LOW, dto.clinicId, { inventoryItemId: item.id, available: remainingTotal });
        }

        recordAudit(state, { actor, clinicId: dto.clinicId, action: dto.isDispense ? 'PHARMACY_DISPENSED' : 'INVENTORY_STOCK_OUT', resourceType: 'INVENTORY', resourceId: item.id });
        const result = { item, allocations: allocations.map((a) => ({ ...a, unitCostCents: Number(a.unitCostCents) })), movements, remainingTotal };
        saveIdempotency(state, 'inv.stockout', idempotencyKey, result);
        return result;
      });
    },

    async dispensePrescription(actor, { prescriptionId, clinicId }, idempotencyKey) {
      if (!idempotencyKey) throw new HttpError(400, 'IDEMPOTENCY_REQUIRED', 'Dispensing requires an idempotencyKey to prevent duplicate dispensing.');
      return store.runInTransaction(async (state, emit) => {
        const cached = checkIdempotency(state, 'rx.dispense', idempotencyKey);
        if (cached) return cached;

        const rx = state.prescriptions.find((p) => p.id === prescriptionId);
        if (!rx) throw new NotFoundError('Prescription not found.');
        const targetClinic = clinicId || rx.clinicId;
        assertPermission(state, actor, 'dispensing.process', { organizationId: actor.organizationId, clinicId: targetClinic, category: 'PATIENT' });

        if (rx.status === 'DISPENSED' || state.dispensations.some((d) => d.prescriptionId === rx.id)) {
          throw new ConflictError('Prescription has already been dispensed.', 'ALREADY_DISPENSED');
        }

        const clinic = state.clinics.find((c) => c.id === targetClinic);
        const refDate = getClinicBusinessDate(new Date(), clinic?.timezone || 'Asia/Hong_Kong');
        const nowIso = new Date().toISOString();
        const dispensationItems = [];

        for (const line of rx.items) {
          const item = state.inventoryItems.find((i) => i.id === line.inventoryItemId);
          if (!item) throw new NotFoundError(`Drug item ${line.drugName} not found.`);
          const batches = state.stockBatches
            .filter((b) => b.clinicId === targetClinic && b.inventoryItemId === item.id)
            .map((b) => ({ id: b.id, batchNumber: b.batchNumber, expiryDate: b.expiryDate, receivedAt: b.receivedAt, unitCostCents: b.unitCostCents, available: b.quantityAvailable }));
          let allocations;
          try {
            allocations = allocateTransactionalFEFO(sortForDeterministicLock(state.stockBatches.filter((b) => b.clinicId === targetClinic && b.inventoryItemId === item.id)), Number(line.quantity), { clinicId: targetClinic, referenceDate: refDate });
          } catch (err) {
            if (err.code === 'INSUFFICIENT_STOCK') {
              throw new ConflictError(`Insufficient stock for prescribed drug ${item.name}.`, 'INSUFFICIENT_STOCK');
            }
            throw err;
          }
          for (const alloc of allocations) {
            const b = state.stockBatches.find((sb) => sb.id === alloc.batchId);
            b.quantityAvailable -= alloc.quantity;
            state.stockMovements.push({
              id: crypto.randomUUID(),
              clinicId: targetClinic,
              inventoryItemId: item.id,
              batchId: b.id,
              movementType: 'DISPENSE',
              signedQuantity: -alloc.quantity,
              unitCostCents: b.unitCostCents,
              referenceType: 'PRESCRIPTION',
              referenceId: rx.id,
              reason: `Dispensed Rx ${rx.id}`,
              actorId: actor.userId,
              occurredAt: nowIso
            });
            dispensationItems.push({
              inventoryItemId: item.id,
              drugName: item.name,
              batchId: b.id,
              batchNumber: b.batchNumber,
              quantityDispensed: alloc.quantity
            });
            if (item.drugDetails?.dangerousDrug) {
              const ddBalance = state.stockBatches
                .filter((sb) => sb.clinicId === targetClinic && sb.inventoryItemId === item.id)
                .reduce((s, sb) => s + sb.quantityAvailable, 0);
              state.controlledDrugEntries.push({
                id: crypto.randomUUID(),
                clinicId: targetClinic,
                inventoryItemId: item.id,
                patientId: rx.patientId,
                doctorId: rx.doctorId,
                movementType: 'DISPENSE',
                signedQuantity: -alloc.quantity,
                runningBalance: ddBalance,
                batchNumber: b.batchNumber,
                recordedBy: actor.userId,
                recordedAt: nowIso
              });
            }
          }
        }

        rx.status = 'DISPENSED';
        const dispensation = {
          id: crypto.randomUUID(),
          prescriptionId: rx.id,
          clinicId: targetClinic,
          patientId: rx.patientId,
          dispensedBy: actor.userId,
          idempotencyKey,
          items: dispensationItems,
          dispensedAt: nowIso
        };
        state.dispensations.push(dispensation);

        // Mark linked queue dispensing task completed
        if (rx.consultationId) {
          const consult = state.consultations.find((c) => c.id === rx.consultationId);
          if (consult?.queueEntryId) {
            const q = state.queueEntries.find((qe) => qe.id === consult.queueEntryId);
            if (q) {
              q.dispensingStatus = 'COMPLETED';
              emit(ClinicEvent.QUEUE_UPDATED, targetClinic, { queueEntryId: q.id });
            }
          }
        }

        recordAudit(state, { actor, clinicId: targetClinic, action: 'PRESCRIPTION_DISPENSED', resourceType: 'PRESCRIPTION', resourceId: rx.id });
        saveIdempotency(state, 'rx.dispense', idempotencyKey, dispensation);
        return dispensation;
      });
    },

    listStockMovements(actor, { clinicId, domain = 'PHARMACY', direction = 'ALL' }) {
      return store.read((state) => {
        const perm = domain === 'WAREHOUSE' ? 'warehouse.read' : 'pharmacy.read';
        assertPermission(state, actor, perm, { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        return state.stockMovements
          .filter((m) => {
            if (m.clinicId !== clinicId) return false;
            const item = state.inventoryItems.find((i) => i.id === m.inventoryItemId);
            if (!item) return false;
            if (domain === 'PHARMACY' && item.type !== 'DRUG') return false;
            if (domain === 'WAREHOUSE' && item.type === 'DRUG') return false;
            if (direction === 'IN' && m.signedQuantity <= 0) return false;
            if (direction === 'OUT' && m.signedQuantity >= 0) return false;
            return true;
          })
          .map((m) => {
            const item = state.inventoryItems.find((i) => i.id === m.inventoryItemId);
            const batch = state.stockBatches.find((b) => b.id === m.batchId);
            return { ...m, itemName: item?.name || '', batchNumber: batch?.batchNumber || '' };
          })
          .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
      });
    },

    listControlledDrugsRegister(actor, clinicId) {
      return store.read((state) => {
        assertPermission(state, actor, 'pharmacy.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        return state.controlledDrugEntries
          .filter((e) => e.clinicId === clinicId)
          .map((e) => {
            const item = state.inventoryItems.find((i) => i.id === e.inventoryItemId);
            const p = e.patientId ? state.patients.find((pt) => pt.id === e.patientId) : null;
            const d = e.doctorId ? state.doctors.find((dr) => dr.id === e.doctorId) : null;
            return {
              ...e,
              drugName: item?.name || '',
              patientName: p ? `${p.patientCode} ${p.chineseName || p.englishName}` : '-',
              doctorName: d?.nameEn || '-'
            };
          });
      });
    },

    // ========================================================================
    // BILLING, PAYMENTS, REFUNDS, EXPENSES & ACCOUNTS PAYABLE (Section 18)
    // ========================================================================
    listInvoices(actor, { clinicId, patientId, outstandingOnly = false }) {
      return store.read((state) => {
        assertPermission(state, actor, 'billing.read', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        return state.invoices
          .filter((inv) => {
            if (inv.clinicId !== clinicId) return false;
            if (patientId && inv.patientId !== patientId) return false;
            if (outstandingOnly && (inv.outstandingCents <= 0 || inv.status === 'VOIDED')) return false;
            return true;
          })
          .map((inv) => {
            const p = state.patients.find((pt) => pt.id === inv.patientId);
            const d = state.doctors.find((dr) => dr.id === inv.doctorId);
            return toPatientBillingSummary(inv, p, d);
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });
    },

    async createAndIssueInvoice(actor, dto, idempotencyKey = null) {
      return store.runInTransaction((state, emit) => {
        const cached = checkIdempotency(state, 'bill.create', idempotencyKey);
        if (cached) return cached;

        assertPermission(state, actor, 'billing.create', {
          organizationId: actor.organizationId,
          clinicId: dto.clinicId,
          category: 'PATIENT'
        });

        const summary = calculateInvoice(dto.items || [], BigInt(dto.discountCents || 0), 0n, 0n);
        state.invoiceSequence += 1;
        const clinic = state.clinics.find((c) => c.id === dto.clinicId);
        const nowIso = new Date().toISOString();
        const issueNow = dto.issueImmediately !== false;

        const invoice = {
          id: crypto.randomUUID(),
          organizationId: actor.organizationId,
          invoiceNumber: `INV-${clinic?.code || 'CNS'}-${String(state.invoiceSequence).padStart(6, '0')}`,
          clinicId: dto.clinicId,
          doctorId: dto.doctorId || null,
          patientId: dto.patientId,
          consultationId: dto.consultationId || null,
          queueEntryId: dto.queueEntryId || null,
          status: issueNow ? (summary.totalCents === 0n ? 'PAID' : 'ISSUED') : 'DRAFT',
          items: (dto.items || []).map((it) => ({
            id: crypto.randomUUID(),
            category: it.category || 'Consultation',
            description: it.description,
            quantity: Number(it.quantity),
            unitPriceCents: Number(it.unitPriceCents),
            lineTotalCents: Number(BigInt(it.quantity) * BigInt(it.unitPriceCents))
          })),
          subtotalCents: Number(summary.subtotalCents),
          discountCents: Number(summary.discountCents),
          creditCents: 0,
          totalCents: Number(summary.totalCents),
          paidCents: 0,
          outstandingCents: Number(summary.outstandingCents),
          voidReason: null,
          issuedAt: issueNow ? nowIso : null,
          createdAt: nowIso
        };

        state.invoices.push(invoice);
        state.journalEntries = state.journalEntries || [];
        if (issueNow && invoice.totalCents > 0) {
          const jLines = [
            { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, accountName: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.name, debitCents: invoice.totalCents }
          ];
          if (invoice.discountCents > 0) {
            jLines.push({ accountCode: FINANCIAL_ACCOUNTS.DISCOUNT_CONTRA.code, accountName: FINANCIAL_ACCOUNTS.DISCOUNT_CONTRA.name, debitCents: invoice.discountCents });
          }
          jLines.push({ accountCode: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.code, accountName: FINANCIAL_ACCOUNTS.CONSULTATION_REVENUE.name, creditCents: invoice.subtotalCents });
          state.journalEntries.push(createBalancedJournalEntry({
            clinicId: dto.clinicId,
            referenceType: 'INVOICE',
            referenceId: invoice.id,
            description: `Issued ${invoice.invoiceNumber}`,
            lines: jLines,
            actorId: actor.userId,
            occurredAt: nowIso
          }));
        }
        state.reportProjections = rebuildIncrementalReportProjections(state);
        recordAudit(state, { actor, clinicId: dto.clinicId, action: issueNow ? 'INVOICE_ISSUED' : 'INVOICE_CREATED', resourceType: 'INVOICE', resourceId: invoice.id });
        emit(ClinicEvent.BILL_CREATED, dto.clinicId, { invoiceId: invoice.id });
        saveIdempotency(state, 'bill.create', idempotencyKey, invoice);
        return invoice;
      });
    },

    async recordPayment(actor, invoiceId, dto, idempotencyKey) {
      if (!idempotencyKey) throw new HttpError(400, 'IDEMPOTENCY_REQUIRED', 'Payment processing requires an idempotencyKey.');
      return store.runInTransaction((state, emit) => {
        const cached = checkIdempotency(state, 'bill.pay', idempotencyKey);
        if (cached) return cached;

        const inv = state.invoices.find((i) => i.id === invoiceId && i.organizationId === actor.organizationId);
        if (!inv) throw new NotFoundError('Invoice not found.');
        assertPermission(state, actor, 'billing.payment', { organizationId: actor.organizationId, clinicId: inv.clinicId, category: 'PATIENT' });

        if (inv.status === 'VOIDED') throw new ConflictError('Cannot pay a voided invoice.');
        if (inv.status === 'DRAFT') {
          inv.status = 'ISSUED';
          inv.issuedAt = new Date().toISOString();
        }

        const settings = resolveSettings(state.systemSettings[actor.organizationId] || {});
        const amountCents = Number(dto.amountCents);
        if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
          throw new HttpError(400, 'INVALID_PAYMENT_AMOUNT', 'Payment amount must be positive cents.');
        }
        if (settings.zeroArMode && amountCents < inv.outstandingCents) {
          throw new ConflictError('Zero-AR mode requires full settlement of invoice balance.', 'ZERO_AR_ENFORCED');
        }
        if (amountCents > inv.outstandingCents) {
          throw new ConflictError('Payment exceeds outstanding invoice balance.', 'OVERPAYMENT_REJECTED');
        }

        const newPaid = BigInt(inv.paidCents) + BigInt(amountCents);
        const summary = calculateInvoice(inv.items, BigInt(inv.discountCents), newPaid, BigInt(inv.creditCents));
        inv.paidCents = Number(summary.paidCents);
        inv.outstandingCents = Number(summary.outstandingCents);
        inv.status = deriveInvoiceStatus(inv.status, summary.totalCents, summary.creditCents, summary.paidCents);

        const nowIso = new Date().toISOString();
        const account = state.chargeAccounts.find((a) => a.id === dto.chargeAccountId) ||
          state.chargeAccounts.find((a) => a.clinicId === inv.clinicId);

        const payment = {
          id: crypto.randomUUID(),
          invoiceId: inv.id,
          clinicId: inv.clinicId,
          chargeAccountId: account?.id || 'cash',
          method: dto.method || account?.source || 'CASH',
          amountCents,
          posTerminalCode: dto.posTerminalCode || null,
          idempotencyKey,
          receivedBy: actor.userId,
          receivedAt: nowIso
        };
        state.payments.push(payment);
        state.journalEntries = state.journalEntries || [];
        const assetAcct = payment.method === 'ALIPAY'
          ? FINANCIAL_ACCOUNTS.ALIPAY_CLEARING
          : (payment.method === 'CARD_POS' || payment.method === 'POS_CARD' ? FINANCIAL_ACCOUNTS.CARD_CLEARING : FINANCIAL_ACCOUNTS.CASH_ON_HAND);
        state.journalEntries.push(createBalancedJournalEntry({
          clinicId: inv.clinicId,
          referenceType: 'PAYMENT',
          referenceId: payment.id,
          description: `Payment on ${inv.invoiceNumber}`,
          lines: [
            { accountCode: assetAcct.code, accountName: assetAcct.name, debitCents: amountCents },
            { accountCode: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.code, accountName: FINANCIAL_ACCOUNTS.ACCOUNTS_RECEIVABLE.name, creditCents: amountCents }
          ],
          actorId: actor.userId,
          occurredAt: nowIso
        }));
        state.reportProjections = rebuildIncrementalReportProjections(state);

        if (account?.posEnabled || dto.posTerminalCode) {
          const termCode = dto.posTerminalCode || state.posTerminals.find((t) => t.clinicId === inv.clinicId)?.terminalCode || 'POS-DEFAULT';
          state.posTransactions.push({
            id: crypto.randomUUID(),
            clinicId: inv.clinicId,
            terminalCode: termCode,
            accountName: account?.accountName || payment.method,
            paymentId: payment.id,
            amountCents,
            occurredAt: nowIso
          });
        }

        if (inv.queueEntryId && inv.outstandingCents === 0) {
          const q = state.queueEntries.find((qe) => qe.id === inv.queueEntryId);
          if (q) {
            q.billingStatus = 'COMPLETED';
            emit(ClinicEvent.QUEUE_UPDATED, inv.clinicId, { queueEntryId: q.id });
          }
        }

        recordAudit(state, { actor, clinicId: inv.clinicId, action: 'PAYMENT_RECORDED', resourceType: 'PAYMENT', resourceId: payment.id });
        emit(ClinicEvent.BILL_PAID, inv.clinicId, { invoiceId: inv.id, paymentId: payment.id });
        const result = { invoice: inv, payment };
        saveIdempotency(state, 'bill.pay', idempotencyKey, result);
        return result;
      });
    },

    async refundPayment(actor, paymentId, { amountCents, reason }, idempotencyKey) {
      if (!idempotencyKey) throw new HttpError(400, 'IDEMPOTENCY_REQUIRED', 'Refunds require an idempotencyKey.');
      return store.runInTransaction((state) => {
        const cached = checkIdempotency(state, 'bill.refund', idempotencyKey);
        if (cached) return cached;

        const payment = state.payments.find((p) => p.id === paymentId);
        if (!payment) throw new NotFoundError('Payment not found.');
        const inv = state.invoices.find((i) => i.id === payment.invoiceId);
        if (!inv) throw new NotFoundError('Invoice not found.');
        assertPermission(state, actor, 'billing.refund', { organizationId: actor.organizationId, clinicId: inv.clinicId, category: 'PATIENT' });

        const refundAmt = Number(amountCents ?? payment.amountCents);
        const alreadyRefunded = state.refunds.filter((r) => r.paymentId === payment.id).reduce((s, r) => s + r.amountCents, 0);
        if (refundAmt <= 0 || refundAmt + alreadyRefunded > payment.amountCents) {
          throw new ConflictError('Refund amount exceeds refundable payment total.');
        }

        const refund = {
          id: crypto.randomUUID(),
          paymentId: payment.id,
          invoiceId: inv.id,
          amountCents: refundAmt,
          reason: String(reason || 'Authorized refund').trim(),
          idempotencyKey,
          approvedBy: actor.userId,
          refundedAt: new Date().toISOString()
        };
        state.refunds.push(refund);
        anomalyMonitor.increment('financial_reversals', 1);
        state.journalEntries = state.journalEntries || [];
        state.journalEntries.push(createBalancedJournalEntry({
          clinicId: inv.clinicId,
          referenceType: 'REFUND_REVERSAL',
          referenceId: refund.id,
          description: `Refund reversal on ${inv.invoiceNumber}: ${refund.reason}`,
          lines: [
            { accountCode: FINANCIAL_ACCOUNTS.DISCOUNT_CONTRA.code, accountName: FINANCIAL_ACCOUNTS.DISCOUNT_CONTRA.name, debitCents: refundAmt },
            { accountCode: FINANCIAL_ACCOUNTS.CASH_ON_HAND.code, accountName: FINANCIAL_ACCOUNTS.CASH_ON_HAND.name, creditCents: refundAmt }
          ],
          actorId: actor.userId,
          occurredAt: refund.refundedAt
        }));
        state.reportProjections = rebuildIncrementalReportProjections(state);

        inv.paidCents -= refundAmt;
        inv.creditCents += refundAmt;
        const summary = calculateInvoice(inv.items, BigInt(inv.discountCents), BigInt(inv.paidCents), BigInt(inv.creditCents));
        inv.outstandingCents = Number(summary.outstandingCents);
        if (inv.paidCents === 0 && inv.creditCents >= inv.totalCents) {
          inv.status = 'REFUNDED';
        } else {
          inv.status = deriveInvoiceStatus(inv.status, summary.totalCents, summary.creditCents, summary.paidCents);
        }

        recordAudit(state, { actor, clinicId: inv.clinicId, action: 'PAYMENT_REFUNDED', resourceType: 'REFUND', resourceId: refund.id, reason: refund.reason });
        const res = { invoice: inv, refund };
        saveIdempotency(state, 'bill.refund', idempotencyKey, res);
        return res;
      });
    },

    async voidInvoice(actor, invoiceId, { reason }) {
      return store.runInTransaction((state) => {
        const inv = state.invoices.find((i) => i.id === invoiceId && i.organizationId === actor.organizationId);
        if (!inv) throw new NotFoundError('Invoice not found.');
        assertPermission(state, actor, 'billing.void', { organizationId: actor.organizationId, clinicId: inv.clinicId, category: 'PATIENT' });
        if (inv.paidCents > 0) {
          throw new ConflictError('Refund confirmed payments before voiding an issued invoice.');
        }
        inv.status = 'VOIDED';
        inv.voidReason = String(reason || 'Voided by authorized user').trim();
        inv.outstandingCents = 0;
        recordAudit(state, { actor, clinicId: inv.clinicId, action: 'INVOICE_VOIDED', resourceType: 'INVOICE', resourceId: inv.id, reason: inv.voidReason });
        return inv;
      });
    },

    // Expenses & Accounts Payable
    listExpenses(actor, { clinicId, year, month }) {
      return store.read((state) => {
        assertPermission(state, actor, 'expenses.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const items = state.expenses.filter((e) => {
          if (e.clinicId !== clinicId) return false;
          if (year && !e.expenseDate.startsWith(String(year))) return false;
          if (year && month && !e.expenseDate.startsWith(`${year}-${String(month).padStart(2, '0')}`)) return false;
          return true;
        });
        return {
          items,
          totalCents: items.reduce((s, e) => s + e.amountCents, 0),
          payees: state.payees.filter((p) => p.clinicId === clinicId),
          categories: state.expenseCategories.filter((c) => c.clinicId === clinicId),
          paymentMethods: state.paymentMethods
        };
      });
    },

    async saveExpense(actor, dto) {
      return store.runInTransaction((state) => {
        assertPermission(state, actor, 'expenses.manage', { organizationId: actor.organizationId, clinicId: dto.clinicId, category: 'GENERAL' });
        if (dto.id) {
          const exp = state.expenses.find((e) => e.id === dto.id && e.clinicId === dto.clinicId);
          if (!exp) throw new NotFoundError('Expense not found.');
          Object.assign(exp, {
            expenseDate: dto.expenseDate ?? exp.expenseDate,
            payeeName: dto.payeeName ?? exp.payeeName,
            categoryName: dto.categoryName ?? exp.categoryName,
            paymentMethod: dto.paymentMethod ?? exp.paymentMethod,
            amountCents: Number(dto.amountCents ?? exp.amountCents),
            remarks: dto.remarks ?? exp.remarks
          });
          recordAudit(state, { actor, clinicId: dto.clinicId, action: 'EXPENSE_UPDATED', resourceType: 'EXPENSE', resourceId: exp.id });
          return exp;
        }
        const exp = {
          id: crypto.randomUUID(),
          clinicId: dto.clinicId,
          expenseDate: dto.expenseDate || getClinicBusinessDate(),
          payeeName: dto.payeeName,
          categoryName: dto.categoryName,
          paymentMethod: dto.paymentMethod || 'Bank Transfer 銀行轉帳',
          amountCents: Number(dto.amountCents || 0),
          remarks: dto.remarks || '',
          createdBy: actor.userId,
          createdAt: new Date().toISOString()
        };
        state.expenses.unshift(exp);
        if (exp.amountCents > 0) {
          state.journalEntries = state.journalEntries || [];
          state.journalEntries.push(createBalancedJournalEntry({
            clinicId: dto.clinicId,
            referenceType: 'EXPENSE',
            referenceId: exp.id,
            description: `Expense: ${exp.payeeName}`,
            lines: [
              { accountCode: FINANCIAL_ACCOUNTS.OPERATING_EXPENSE.code, accountName: FINANCIAL_ACCOUNTS.OPERATING_EXPENSE.name, debitCents: exp.amountCents },
              { accountCode: FINANCIAL_ACCOUNTS.CASH_ON_HAND.code, accountName: FINANCIAL_ACCOUNTS.CASH_ON_HAND.name, creditCents: exp.amountCents }
            ],
            actorId: actor.userId
          }));
        }
        state.reportProjections = rebuildIncrementalReportProjections(state);
        recordAudit(state, { actor, clinicId: dto.clinicId, action: 'EXPENSE_CREATED', resourceType: 'EXPENSE', resourceId: exp.id });
        return exp;
      });
    },

    async deleteExpense(actor, expenseId, clinicId) {
      return store.runInTransaction((state) => {
        assertPermission(state, actor, 'expenses.manage', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        state.expenses = state.expenses.filter((e) => e.id !== expenseId);
        recordAudit(state, { actor, clinicId, action: 'EXPENSE_DELETED', resourceType: 'EXPENSE', resourceId: expenseId });
        return { ok: true };
      });
    },

    listAccountsPayable(actor, { clinicId, year, month, unsettledOnly = false }) {
      return store.read((state) => {
        assertPermission(state, actor, 'payables.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const items = state.accountsPayable.filter((ap) => {
          if (ap.clinicId !== clinicId) return false;
          if (unsettledOnly && ap.settled) return false;
          if (year && month && !ap.entryDate.startsWith(`${year}-${String(month).padStart(2, '0')}`)) return false;
          return true;
        });
        return { items, totalOutstandingCents: items.filter((i) => !i.settled).reduce((s, i) => s + i.amountCents, 0) };
      });
    },

    async saveOrSettlePayable(actor, dto) {
      return store.runInTransaction((state) => {
        assertPermission(state, actor, 'payables.manage', { organizationId: actor.organizationId, clinicId: dto.clinicId, category: 'GENERAL' });
        if (dto.id) {
          const ap = state.accountsPayable.find((a) => a.id === dto.id && a.clinicId === dto.clinicId);
          if (!ap) throw new NotFoundError('Payable not found.');
          const wasSettled = ap.settled;
          ap.entryDate = dto.entryDate ?? ap.entryDate;
          ap.payeeName = dto.payeeName ?? ap.payeeName;
          ap.categoryName = dto.categoryName ?? ap.categoryName;
          ap.paymentMethod = dto.paymentMethod ?? ap.paymentMethod;
          ap.amountCents = Number(dto.amountCents ?? ap.amountCents);
          ap.remarks = dto.remarks ?? ap.remarks;
          ap.settled = Boolean(dto.settled);
          ap.settledDate = ap.settled ? (dto.settledDate || getClinicBusinessDate()) : null;
          if (!wasSettled && ap.settled) {
            state.expenses.unshift({
              id: crypto.randomUUID(),
              clinicId: ap.clinicId,
              expenseDate: ap.settledDate,
              payeeName: ap.payeeName,
              categoryName: ap.categoryName,
              paymentMethod: ap.paymentMethod,
              amountCents: ap.amountCents,
              remarks: `Settled AP: ${ap.remarks}`,
              createdBy: actor.userId,
              createdAt: new Date().toISOString()
            });
          }
          recordAudit(state, { actor, clinicId: ap.clinicId, action: ap.settled ? 'PAYABLE_SETTLED' : 'PAYABLE_UPDATED', resourceType: 'PAYABLE', resourceId: ap.id });
          return ap;
        }
        const ap = {
          id: crypto.randomUUID(),
          clinicId: dto.clinicId,
          entryDate: dto.entryDate || getClinicBusinessDate(),
          settledDate: dto.settled ? (dto.settledDate || getClinicBusinessDate()) : null,
          settled: Boolean(dto.settled),
          payeeName: dto.payeeName,
          categoryName: dto.categoryName,
          paymentMethod: dto.paymentMethod || 'Cheque 支票',
          amountCents: Number(dto.amountCents || 0),
          remarks: dto.remarks || '',
          createdBy: actor.userId
        };
        state.accountsPayable.unshift(ap);
        recordAudit(state, { actor, clinicId: dto.clinicId, action: 'PAYABLE_CREATED', resourceType: 'PAYABLE', resourceId: ap.id });
        return ap;
      });
    },

    // ========================================================================
    // REPORTING ENGINE (Section 19 — All 9 Tabs & 25-Report Catalog)
    // ========================================================================
    getReportCatalog(actor, { scope = 'CLINIC', period = 'DAILY' }) {
      return {
        available: getAvailableReports(scope, period, actor.permissions),
        fullCatalog: REPORT_CATALOG
      };
    },

    async generateReport(actor, { reportKey, scope = 'CLINIC', period = 'DAILY', clinicId, doctorId, date, year, month, startDate, endDate, isExport = false }) {
      return store.runInTransaction((state) => {
        const def = REPORT_CATALOG.find((r) => r.key === reportKey) || REPORT_CATALOG[2];
        assertPermission(state, actor, def.permission, {
          organizationId: actor.organizationId,
          clinicId,
          doctorId: doctorId && doctorId !== 'ALL' ? doctorId : null,
          category: 'GENERAL',
          isExport
        });

        // Resolve clinic-local date window
        let fromDate = startDate || date || getClinicBusinessDate();
        let toDate = endDate || date || fromDate;
        if (period === 'MONTHLY' && year && month) {
          const ym = `${year}-${String(month).padStart(2, '0')}`;
          fromDate = `${ym}-01`;
          toDate = `${ym}-31`;
        }

        const inDateWindow = (isoStr) => {
          if (!isoStr) return false;
          const d = isoStr.length === 10 ? isoStr : getClinicBusinessDate(new Date(isoStr));
          return d >= fromDate && d <= toDate;
        };

        const matchScope = (rec) => {
          if (clinicId && rec.clinicId !== clinicId) return false;
          if ((scope === 'DOCTOR' || (doctorId && doctorId !== 'ALL')) && doctorId && doctorId !== 'ALL' && rec.doctorId !== doctorId) {
            return false;
          }
          return true;
        };

        let columns = [];
        let rows = [];
        let totals = {};

        const scopedInvoices = state.invoices.filter((i) => matchScope(i) && inDateWindow(i.issuedAt || i.createdAt));
        const activeInvoices = scopedInvoices.filter((i) => i.status !== 'VOIDED' && i.status !== 'DRAFT');

        if (['revenue-summary', 'detailed-revenue', 'clinic-income', 'doctor-income', 'income-summary'].includes(def.key)) {
          columns = ['Invoice No.', 'Date', 'Patient', 'Doctor', 'Status', 'Subtotal (HKD)', 'Discount (HKD)', 'Net Total (HKD)', 'Paid (HKD)', 'Outstanding (HKD)'];
          rows = activeInvoices.map((i) => {
            const p = state.patients.find((pt) => pt.id === i.patientId);
            const d = state.doctors.find((dr) => dr.id === i.doctorId);
            return [
              i.invoiceNumber,
              (i.issuedAt || i.createdAt).slice(0, 10),
              p ? `${p.patientCode} ${p.chineseName || p.englishName}` : i.patientId,
              d?.nameEn || '-',
              i.status,
              (i.subtotalCents / 100).toFixed(2),
              (i.discountCents / 100).toFixed(2),
              ((i.totalCents - i.creditCents) / 100).toFixed(2),
              (i.paidCents / 100).toFixed(2),
              (i.outstandingCents / 100).toFixed(2)
            ];
          });
          totals = {
            invoiceCount: activeInvoices.length,
            totalRevenueCents: activeInvoices.reduce((s, i) => s + (i.totalCents - i.creditCents), 0),
            totalPaidCents: activeInvoices.reduce((s, i) => s + i.paidCents, 0),
            totalOutstandingCents: activeInvoices.reduce((s, i) => s + i.outstandingCents, 0)
          };
        } else if (['transaction-summary', 'detailed-transactions', 'alipay-settlement'].includes(def.key)) {
          const pays = state.payments.filter((p) => (!clinicId || p.clinicId === clinicId) && inDateWindow(p.receivedAt) && (def.key !== 'alipay-settlement' || p.method === 'ALIPAY'));
          columns = ['Date/Time', 'Invoice', 'Method', 'POS Terminal', 'Amount (HKD)'];
          rows = pays.map((p) => {
            const inv = state.invoices.find((i) => i.id === p.invoiceId);
            return [p.receivedAt.slice(0, 19).replace('T', ' '), inv?.invoiceNumber || p.invoiceId, p.method, p.posTerminalCode || '-', (p.amountCents / 100).toFixed(2)];
          });
          totals = { transactionCount: pays.length, totalCollectedCents: pays.reduce((s, p) => s + p.amountCents, 0) };
        } else if (['accounts-receivable', 'outstanding-bills'].includes(def.key)) {
          const unpaid = state.invoices.filter((i) => matchScope(i) && i.outstandingCents > 0 && i.status !== 'VOIDED');
          columns = ['Invoice No.', 'Date', 'Patient', 'Total (HKD)', 'Paid (HKD)', 'Outstanding AR (HKD)'];
          rows = unpaid.map((i) => {
            const p = state.patients.find((pt) => pt.id === i.patientId);
            return [i.invoiceNumber, (i.issuedAt || i.createdAt).slice(0, 10), p ? `${p.patientCode} ${p.chineseName || p.englishName}` : '', (i.totalCents / 100).toFixed(2), (i.paidCents / 100).toFixed(2), (i.outstandingCents / 100).toFixed(2)];
          });
          totals = { count: unpaid.length, totalOutstandingCents: unpaid.reduce((s, i) => s + i.outstandingCents, 0) };
        } else if (def.key === 'expenses') {
          const exps = state.expenses.filter((e) => (!clinicId || e.clinicId === clinicId) && inDateWindow(e.expenseDate));
          columns = ['Date', 'Payee', 'Category', 'Method', 'Amount (HKD)', 'Remarks'];
          rows = exps.map((e) => [e.expenseDate, e.payeeName, e.categoryName, e.paymentMethod, (e.amountCents / 100).toFixed(2), e.remarks]);
          totals = { count: exps.length, totalExpensesCents: exps.reduce((s, e) => s + e.amountCents, 0) };
        } else if (['dispensed-drugs', 'drug-consumption', 'dangerous-drugs'].includes(def.key)) {
          const mvs = state.stockMovements.filter((m) => (!clinicId || m.clinicId === clinicId) && m.signedQuantity < 0 && inDateWindow(m.occurredAt));
          columns = ['Date', 'Drug', 'DD', 'Movement', 'Qty'];
          rows = mvs
            .map((m) => {
              const item = state.inventoryItems.find((i) => i.id === m.inventoryItemId);
              return { m, item };
            })
            .filter(({ item }) => item?.type === 'DRUG' && (def.key !== 'dangerous-drugs' || item.drugDetails?.dangerousDrug))
            .map(({ m, item }) => [m.occurredAt.slice(0, 10), item.name, item.drugDetails?.dangerousDrug ? 'YES' : 'NO', m.movementType, Math.abs(m.signedQuantity)]);
          totals = { movementCount: rows.length };
        } else if (['drug-reorder', 'expired-drugs'].includes(def.key)) {
          const today = getClinicBusinessDate();
          columns = ['Drug Code', 'Drug Name', 'Batch / Status', 'Available', 'Reorder / Expiry'];
          if (def.key === 'expired-drugs') {
            const expBatches = state.stockBatches.filter((b) => (!clinicId || b.clinicId === clinicId) && b.expiryDate && b.expiryDate <= toDate);
            rows = expBatches.map((b) => {
              const item = state.inventoryItems.find((i) => i.id === b.inventoryItemId);
              return [item?.code || '', item?.name || '', b.batchNumber, b.quantityAvailable, b.expiryDate];
            });
          } else {
            const inv = this.listInventory(actor, { clinicId, domain: 'PHARMACY', reorderOnly: true });
            rows = inv.items.map((i) => [i.code, i.name, i.status, i.stockOnHand, `Reorder <= ${i.reorderLevel}`]);
          }
          totals = { itemCount: rows.length, referenceDate: today };
        } else if (['billing-item-stats', 'billing-category-stats', 'discounts', 'voided-bills'].includes(def.key)) {
          if (def.key === 'voided-bills') {
            const voided = scopedInvoices.filter((i) => i.status === 'VOIDED');
            columns = ['Invoice No.', 'Date', 'Original Total (HKD)', 'Void Reason'];
            rows = voided.map((i) => [i.invoiceNumber, i.createdAt.slice(0, 10), (i.totalCents / 100).toFixed(2), i.voidReason || '']);
          } else if (def.key === 'discounts') {
            const disc = activeInvoices.filter((i) => i.discountCents > 0);
            columns = ['Invoice No.', 'Date', 'Subtotal (HKD)', 'Discount (HKD)'];
            rows = disc.map((i) => [i.invoiceNumber, (i.issuedAt || i.createdAt).slice(0, 10), (i.subtotalCents / 100).toFixed(2), (i.discountCents / 100).toFixed(2)]);
          } else {
            const grouped = new Map();
            for (const inv of activeInvoices) {
              for (const it of inv.items) {
                const k = def.key === 'billing-category-stats' ? it.category : it.description;
                const cur = grouped.get(k) || { qty: 0, cents: 0 };
                cur.qty += Number(it.quantity);
                cur.cents += Number(it.lineTotalCents);
                grouped.set(k, cur);
              }
            }
            columns = [def.key === 'billing-category-stats' ? 'Category' : 'Charge Item', 'Quantity', 'Gross Amount (HKD)'];
            rows = [...grouped.entries()].map(([k, v]) => [k, v.qty, (v.cents / 100).toFixed(2)]);
          }
        } else if (def.key === 'failed-appointments') {
          const failed = state.appointments.filter((a) => matchScope(a) && ['CANCELLED', 'NO_SHOW'].includes(a.status) && inDateWindow(a.startAt));
          columns = ['Date/Time', 'Patient ID', 'Status', 'Note'];
          rows = failed.map((a) => [a.startAt.slice(0, 16).replace('T', ' '), a.patientId, a.status, a.note]);
        } else if (def.key === 'laboratory-orders') {
          const labs = state.labOrders.filter((l) => matchScope(l) && inDateWindow(l.orderedAt));
          columns = ['Date', 'Laboratory', 'Tests', 'Status', 'Summary'];
          rows = labs.map((l) => [l.orderedAt.slice(0, 10), l.laboratoryName, (l.items || []).map((x) => x.testName).join('; '), l.status, l.resultSummary || '-']);
        } else if (def.key === 'diagnosis-statistics') {
          const consults = state.consultations.filter((c) => matchScope(c) && inDateWindow(c.createdAt));
          const counts = new Map();
          for (const c of consults) {
            for (const dg of c.diagnoses || []) {
              const k = `${dg.code} — ${dg.term}`;
              counts.set(k, (counts.get(k) || 0) + 1);
            }
          }
          columns = ['Diagnosis Code & Term', 'Encounter Count'];
          rows = [...counts.entries()].map(([k, cnt]) => [k, cnt]);
        } else if (def.key === 'pos-reconciliation') {
          const txs = state.posTransactions.filter((t) => (!clinicId || t.clinicId === clinicId) && inDateWindow(t.occurredAt));
          const grouped = new Map();
          for (const t of txs) {
            const k = `${t.occurredAt.slice(0, 10)}|${t.terminalCode}|${t.accountName}`;
            const cur = grouped.get(k) || { count: 0, cents: 0 };
            cur.count += 1;
            cur.cents += t.amountCents;
            grouped.set(k, cur);
          }
          columns = ['Date', 'POS Terminal', 'Tx Count', 'Account', 'Amount (HKD)', 'Total (HKD)'];
          rows = [...grouped.entries()].map(([k, v]) => {
            const [dt, term, acc] = k.split('|');
            return [dt, term, v.count, acc, (v.cents / 100).toFixed(2), (v.cents / 100).toFixed(2)];
          });
          totals = { totalPosCents: txs.reduce((s, t) => s + t.amountCents, 0) };
        }

        if (isExport) {
          anomalyMonitor.increment('report_exports', 1);
          recordAudit(state, { actor, clinicId, action: `REPORT_EXPORTED:${def.code}`, resourceType: 'REPORT', resourceId: def.key });
        }

        return {
          report: def,
          freshnessLabel: state.reportProjections?.freshnessLabel || formatHktFreshness(),
          fromDate,
          toDate,
          columns,
          rows,
          totals
        };
      });
    },

    listAuditLogs(actor, { clinicId, actionFilter = '', usernameFilter = '', startDate = '', endDate = '' }) {
      return store.read((state) => {
        const targetClinic = clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'reports.audit.read', { organizationId: actor.organizationId, clinicId: targetClinic, category: 'GENERAL' });
        return [...state.auditLogs].reverse().filter((log) => {
          if (clinicId && log.clinicId && log.clinicId !== clinicId) return false;
          if (actionFilter && !log.action.toLowerCase().includes(actionFilter.toLowerCase())) return false;
          if (usernameFilter && !(log.actorUsername || '').toLowerCase().includes(usernameFilter.toLowerCase())) return false;
          const d = log.occurredAt.slice(0, 10);
          if (startDate && d < startDate) return false;
          if (endDate && d > endDate) return false;
          return true;
        }).slice(0, 200);
      });
    },

    // ========================================================================
    // SECONDARY FRONT-DESK, DOCUMENTS & ADMINISTRATION (Module 1 Tabs 6-11 + Module 8)
    // ========================================================================
    getFrontDeskCollections(actor, clinicId) {
      return store.read((state) => {
        assertPermission(state, actor, 'appointments.read', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        const attachPatient = (rec) => {
          const p = state.patients.find((pt) => pt.id === rec.patientId);
          const d = state.doctors.find((dr) => dr.id === rec.doctorId);
          return {
            ...rec,
            patientCode: p?.patientCode || '',
            patientName: p?.chineseName || p?.englishName || '',
            patientPhone: p?.mobile || p?.telephone || '',
            doctorName: d?.nameEn || ''
          };
        };
        return {
          preapprovals: state.insurancePreapprovals.filter((x) => x.clinicId === clinicId).map(attachPatient),
          voiceMessages: state.voiceMessages.filter((x) => x.clinicId === clinicId).map((x) => ({
            ...x,
            doctorName: state.doctors.find((d) => d.id === x.doctorId)?.nameEn || ''
          })),
          publicHolidays: state.publicHolidays.filter((x) => x.clinicId === clinicId).sort((a, b) => a.holidayDate.localeCompare(b.holidayDate)),
          recalls: state.recalls.filter((x) => x.clinicId === clinicId).map(attachPatient),
          labOrders: state.labOrders.filter((x) => x.clinicId === clinicId).map(attachPatient),
          reminders: state.appointmentReminders.filter((x) => x.clinicId === clinicId),
          appointmentNotes: state.appointmentNotes.filter((x) => x.clinicId === clinicId)
        };
      });
    },

    async mutateFrontDeskItem(actor, kind, op, dto) {
      return store.runInTransaction((state) => {
        const clinicId = dto.clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'appointments.update', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const map = {
          preapproval: 'insurancePreapprovals',
          voice: 'voiceMessages',
          holiday: 'publicHolidays',
          recall: 'recalls',
          lab: 'labOrders',
          health: 'healthMeasurements'
        };
        const col = map[kind];
        if (!col) throw new HttpError(400, 'UNKNOWN_COLLECTION', `Unsupported collection ${kind}`);
        if (op === 'delete') {
          state[col] = state[col].filter((x) => x.id !== dto.id);
          recordAudit(state, { actor, clinicId, action: `${kind.toUpperCase()}_DELETED`, resourceType: kind.toUpperCase(), resourceId: dto.id });
          return { ok: true };
        }
        if (dto.id) {
          const item = state[col].find((x) => x.id === dto.id);
          if (!item) throw new NotFoundError('Record not found.');
          Object.assign(item, dto);
          recordAudit(state, { actor, clinicId, action: `${kind.toUpperCase()}_UPDATED`, resourceType: kind.toUpperCase(), resourceId: item.id });
          return item;
        }
        const created = { id: crypto.randomUUID(), ...dto, clinicId, createdAt: new Date().toISOString() };
        if (kind === 'holiday' && created.holidayDate) created.year = Number(created.holidayDate.slice(0, 4));
        if (kind === 'health') {
          created.recordedBy = actor.userId;
          created.recordedAt = created.createdAt;
        }
        state[col].unshift(created);
        recordAudit(state, { actor, clinicId, action: `${kind.toUpperCase()}_CREATED`, resourceType: kind.toUpperCase(), resourceId: created.id });
        return created;
      });
    },

    async renderDocument(actor, { templateId, clinicId, patientId, doctorId, content = '', diagnosis = '', restDays = '1' }) {
      return store.runInTransaction((state) => {
        assertPermission(state, actor, 'patients.read', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        const tpl = state.documentTemplates.find((t) => t.id === templateId) || state.documentTemplates[0];
        const clinic = state.clinics.find((c) => c.id === clinicId);
        const patient = state.patients.find((p) => p.id === patientId);
        const doctor = state.doctors.find((d) => d.id === (doctorId || actor.linkedDoctorId)) || state.doctors[0];
        const html = renderDocumentTemplate(tpl.htmlBody, {
          clinic: {
            code: clinic?.code,
            nameEn: clinic?.nameEn,
            nameZh: clinic?.nameZh,
            address: clinic?.address,
            phone: clinic?.phone,
            fax: clinic?.fax
          },
          patient: {
            displayName: patient ? `${patient.englishName} ${patient.chineseName}`.trim() : '',
            englishName: patient?.englishName,
            chineseName: patient?.chineseName,
            code: patient?.patientCode,
            gender: patient?.gender,
            dob: patient?.dateOfBirth || ''
          },
          doctor: {
            displayName: doctor?.nameEn,
            nameEn: doctor?.nameEn,
            nameZh: doctor?.nameZh,
            qualification: doctor?.specialtyEn,
            printTitle: doctor?.printTitle || 'Doctor'
          },
          document: {
            title: tpl.title,
            date: getClinicBusinessDate(),
            content,
            diagnosis,
            restDays
          }
        });
        const doc = {
          id: crypto.randomUUID(),
          clinicId,
          doctorId: doctor?.id,
          patientId,
          docType: tpl.docType,
          title: tpl.title,
          storageKey: generateOpaqueStorageKey('clinical-doc'),
          renderedHtml: html,
          createdAt: new Date().toISOString()
        };
        state.clinicalDocuments.unshift(doc);
        recordAudit(state, { actor, clinicId, action: 'DOCUMENT_RENDERED', resourceType: 'DOCUMENT', resourceId: doc.id });
        return doc;
      });
    },

    getAdministrationBundle(actor, clinicId) {
      return store.read((state) => {
        const targetClinic = clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'settings.read', { organizationId: actor.organizationId, clinicId: targetClinic, category: 'GENERAL' });
        const canManageUsers = actor.permissions.has('settings.users.manage');
        return {
          clinics: state.clinics,
          doctors: state.doctors,
          roles: state.roles,
          permissionTree: PERMISSION_TREE,
          users: canManageUsers
            ? state.users.map(({ passwordHash, totpSecret, ...safe }) => ({ ...safe, hasTotpSecret: Boolean(totpSecret) }))
            : [],
          printerTemplates: state.printerTemplates.filter((p) => !clinicId || p.clinicId === clinicId),
          chargeAccounts: state.chargeAccounts.filter((c) => !clinicId || c.clinicId === clinicId),
          chargeItems: state.chargeItems.filter((c) => !clinicId || c.clinicId === clinicId),
          appointmentNotes: state.appointmentNotes.filter((a) => !clinicId || a.clinicId === clinicId),
          laboratoryTests: state.laboratoryTests,
          doctorDictionary: state.doctorDictionary,
          addressBook: state.addressBook,
          medicalDictionary: state.medicalDictionary,
          documentTemplates: state.documentTemplates,
          programSettings: resolveSettings(state.systemSettings[actor.organizationId] || {}),
          integrationSettings: state.integrationSettings,
          posTerminals: state.posTerminals.filter((t) => !clinicId || t.clinicId === clinicId)
        };
      });
    },

    async saveAdministrationEntity(actor, section, dto) {
      return store.runInTransaction((state) => {
        const clinicId = dto.clinicId || [...actor.clinicIds][0];
        const permMap = {
          clinic: 'settings.clinics.manage',
          doctor: 'settings.doctors.manage',
          user: 'settings.users.manage',
          role: 'settings.roles.manage',
          programSettings: 'settings.program.manage'
        };
        const requiredPerm = permMap[section] || 'settings.catalogs.manage';
        assertPermission(state, actor, requiredPerm, { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });

        if (section === 'programSettings') {
          const updated = resolveSettings(state.systemSettings[actor.organizationId] || {}, dto);
          state.systemSettings[actor.organizationId] = updated;
          recordAudit(state, { actor, clinicId, action: 'PROGRAM_SETTINGS_UPDATED', resourceType: 'SETTINGS', resourceId: actor.organizationId });
          return updated;
        }

        if (section === 'user') {
          if (dto.id) {
            const u = state.users.find((x) => x.id === dto.id);
            if (!u) throw new NotFoundError('User not found.');
            if (dto.displayName !== undefined) u.displayName = dto.displayName;
            if (dto.roles !== undefined) u.roles = dto.roles;
            if (dto.clinicIds !== undefined) u.clinicIds = dto.clinicIds;
            if (dto.doctorIds !== undefined) u.doctorIds = dto.doctorIds;
            if (dto.linkedDoctorId !== undefined) u.linkedDoctorId = dto.linkedDoctorId || null;
            if (dto.restrictPatientData !== undefined) u.restrictPatientData = Boolean(dto.restrictPatientData);
            if (dto.restrictMedicalRecords !== undefined) u.restrictMedicalRecords = Boolean(dto.restrictMedicalRecords);
            if (dto.mfaEnabled !== undefined) u.mfaEnabled = Boolean(dto.mfaEnabled);
            if (dto.totpEnabled !== undefined) {
              u.totpEnabled = Boolean(dto.totpEnabled);
              if (u.totpEnabled && !u.totpSecret) u.totpSecret = generateTotpSecret();
            }
            if (dto.otpPhones !== undefined) u.otpPhones = dto.otpPhones.slice(0, 3);
            if (dto.password) u.passwordHash = hashPassword(dto.password);
            if (dto.active !== undefined) u.active = Boolean(dto.active);
            recordAudit(state, { actor, clinicId, action: 'USER_PERMISSIONS_OR_PROFILE_UPDATED', resourceType: 'USER', resourceId: u.id });
            const { passwordHash, ...safe } = u;
            return safe;
          }
          if (!dto.username || !dto.password) throw new HttpError(400, 'USER_FIELDS_REQUIRED', 'Username and password required.');
          if (state.users.some((u) => u.username.toLowerCase() === dto.username.toLowerCase())) {
            throw new ConflictError('Username already exists.');
          }
          const totpSecret = dto.totpEnabled ? generateTotpSecret() : '';
          const createdUser = {
            id: crypto.randomUUID(),
            organizationId: actor.organizationId,
            username: dto.username.trim(),
            displayName: dto.displayName || dto.username.trim(),
            passwordHash: hashPassword(dto.password),
            roles: dto.roles?.length ? dto.roles : ['Receptionist'],
            linkedDoctorId: dto.linkedDoctorId || null,
            clinicIds: dto.clinicIds?.length ? dto.clinicIds : [clinicId],
            doctorIds: dto.doctorIds || [],
            restrictPatientData: Boolean(dto.restrictPatientData),
            restrictMedicalRecords: dto.restrictMedicalRecords !== undefined ? Boolean(dto.restrictMedicalRecords) : true,
            mfaEnabled: Boolean(dto.mfaEnabled),
            totpEnabled: Boolean(dto.totpEnabled),
            otpPhones: (dto.otpPhones || []).slice(0, 3),
            totpSecret,
            active: true
          };
          state.users.push(createdUser);
          recordAudit(state, { actor, clinicId, action: 'USER_CREATED', resourceType: 'USER', resourceId: createdUser.id });
          const { passwordHash, ...safe } = createdUser;
          return safe;
        }

        if (section === 'role') {
          if (dto.id) {
            const role = state.roles.find((r) => r.id === dto.id);
            if (!role) throw new NotFoundError('Role not found.');
            if (dto.name) role.name = dto.name;
            if (Array.isArray(dto.permissions)) role.permissions = dto.permissions;
            recordAudit(state, { actor, clinicId, action: 'ROLE_UPDATED', resourceType: 'ROLE', resourceId: role.id });
            return role;
          }
          const role = {
            id: crypto.randomUUID(),
            organizationId: actor.organizationId,
            name: dto.name,
            permissions: dto.permissions || [],
            createdAt: new Date().toISOString()
          };
          state.roles.push(role);
          recordAudit(state, { actor, clinicId, action: 'ROLE_CREATED', resourceType: 'ROLE', resourceId: role.id });
          return role;
        }

        const collectionMap = {
          clinic: 'clinics',
          doctor: 'doctors',
          printer: 'printerTemplates',
          chargeAccount: 'chargeAccounts',
          chargeItem: 'chargeItems',
          appointmentNote: 'appointmentNotes',
          labTest: 'laboratoryTests',
          doctorThesaurus: 'doctorDictionary',
          addressBook: 'addressBook',
          medicalThesaurus: 'medicalDictionary',
          fileTemplate: 'documentTemplates',
          integration: 'integrationSettings'
        };
        const col = collectionMap[section];
        if (!col) throw new HttpError(400, 'UNKNOWN_ADMIN_SECTION', `Unknown admin section: ${section}`);

        if (dto._delete && dto.id) {
          state[col] = state[col].filter((x) => x.id !== dto.id);
          recordAudit(state, { actor, clinicId, action: `ADMIN_${section.toUpperCase()}_DELETED`, resourceType: section.toUpperCase(), resourceId: dto.id });
          return { ok: true };
        }

        if (dto.id) {
          const item = state[col].find((x) => x.id === dto.id);
          if (!item) throw new NotFoundError('Configuration record not found.');
          Object.assign(item, dto);
          recordAudit(state, { actor, clinicId, action: `ADMIN_${section.toUpperCase()}_UPDATED`, resourceType: section.toUpperCase(), resourceId: item.id });
          return item;
        }

        const created = { id: crypto.randomUUID(), organizationId: actor.organizationId, ...dto };
        state[col].push(created);
        recordAudit(state, { actor, clinicId, action: `ADMIN_${section.toUpperCase()}_CREATED`, resourceType: section.toUpperCase(), resourceId: created.id });
        return created;
      });
    },

    async executeProgramUtility(actor, { utilityKey, sourceClinicId, targetClinicId, oldCodeOrName, newCodeOrName }) {
      return store.runInTransaction((state) => {
        const clinicId = sourceClinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'settings.program.manage', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        let summary = '';
        if (utilityKey === 'copyPharmacy' || utilityKey === 'copyWarehouse') {
          const isDrug = utilityKey === 'copyPharmacy';
          const items = state.inventoryItems.filter((i) => (isDrug ? i.type === 'DRUG' : i.type !== 'DRUG'));
          summary = `Verified ${items.length} ${isDrug ? 'pharmacy' : 'warehouse'} master catalog item(s) available for target clinic.`;
        } else if (utilityKey === 'renameClinicCode') {
          const c = state.clinics.find((cl) => cl.code === oldCodeOrName);
          if (!c) throw new NotFoundError('Clinic code not found.');
          c.code = String(newCodeOrName).trim().toUpperCase();
          summary = `Renamed clinic code ${oldCodeOrName} -> ${c.code}`;
        } else if (utilityKey === 'renameDoctorCode') {
          const d = state.doctors.find((dr) => dr.code === oldCodeOrName || dr.nameEn === oldCodeOrName);
          if (!d) throw new NotFoundError('Doctor not found.');
          d.code = String(newCodeOrName).trim().toUpperCase();
          summary = `Updated doctor code to ${d.code}`;
        } else if (utilityKey === 'renameDrugName' || utilityKey === 'renameInventoryName') {
          const it = state.inventoryItems.find((i) => i.name === oldCodeOrName || i.code === oldCodeOrName);
          if (!it) throw new NotFoundError('Inventory item not found.');
          it.name = String(newCodeOrName).trim();
          summary = `Renamed inventory item to ${it.name}`;
        } else if (utilityKey === 'renameChargeItem') {
          const updated = state.chargeItems.filter((c) => c.name === oldCodeOrName);
          for (const c of updated) c.name = String(newCodeOrName).trim();
          summary = `Updated ${updated.length} charge item record(s).`;
        } else {
          summary = `Utility '${utilityKey}' configuration saved.`;
        }
        recordAudit(state, { actor, clinicId, action: `PROGRAM_UTILITY:${utilityKey}`, resourceType: 'SETTINGS', reason: summary });
        return { ok: true, summary };
      });
    },

    // ========================================================================
    // V2.0.0 ALGORITHMS, CYBERSECURITY, INTEGRITY & OBSERVABILITY METHODS
    // ========================================================================
    _buildActorForTest(userId) {
      return store.read((state) => {
        const user = state.users.find((u) => u.id === userId);
        return buildUserContext(state, user);
      });
    },

    checkPatientDuplicates(actor, dto) {
      return store.read((state) => {
        const clinicId = dto.clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'patients.read', { organizationId: actor.organizationId, clinicId, category: 'PATIENT' });
        ensurePatientIndex(state);
        const candidates = state.patients.filter((p) => p.organizationId === actor.organizationId && p.active !== false);
        return evaluateDuplicateCandidates(candidates, dto);
      });
    },

    async mergePatientRecords(actor, { sourcePatientId, targetPatientId, reason, clinicId }) {
      if (!reason || String(reason).trim().length < 5) {
        throw new HttpError(400, 'MERGE_REASON_REQUIRED', 'Audited patient merge requires an explicit clinical/administrative reason.');
      }
      if (sourcePatientId === targetPatientId) {
        throw new HttpError(400, 'INVALID_MERGE', 'Source and target patient must be distinct.');
      }
      return store.runInTransaction((state) => {
        const targetClinic = clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'patients.update', { organizationId: actor.organizationId, clinicId: targetClinic, category: 'PATIENT' });
        const source = state.patients.find((p) => p.id === sourcePatientId && p.organizationId === actor.organizationId);
        const target = state.patients.find((p) => p.id === targetPatientId && p.organizationId === actor.organizationId);
        if (!source || !target) throw new NotFoundError('Patient record not found for merge.');
        if (!source.active) throw new ConflictError('Source patient is already archived or merged.');

        const movedAppointmentIds = state.appointments.filter((a) => a.patientId === source.id).map((a) => a.id);
        for (const a of state.appointments) if (a.patientId === source.id) a.patientId = target.id;

        const movedConsultationIds = state.consultations.filter((c) => c.patientId === source.id).map((c) => c.id);
        for (const c of state.consultations) if (c.patientId === source.id) c.patientId = target.id;

        const movedInvoiceIds = state.invoices.filter((i) => i.patientId === source.id).map((i) => i.id);
        for (const i of state.invoices) if (i.patientId === source.id) i.patientId = target.id;

        source.active = false;
        source.mergedIntoPatientId = target.id;
        source.version += 1;
        target.version += 1;

        const mergeRecord = {
          id: crypto.randomUUID(),
          sourcePatientId: source.id,
          targetPatientId: target.id,
          movedAppointmentIds,
          movedConsultationIds,
          movedInvoiceIds,
          reason: String(reason).trim(),
          mergedBy: actor.userId,
          mergedAt: new Date().toISOString(),
          reversedAt: null
        };
        state.patientMerges = state.patientMerges || [];
        state.patientMerges.push(mergeRecord);
        indexedPatientRef = null;

        recordAudit(state, {
          actor,
          clinicId: targetClinic,
          action: 'PATIENT_RECORDS_MERGED',
          resourceType: 'PATIENT_MERGE',
          resourceId: mergeRecord.id,
          reason: mergeRecord.reason
        });
        return mergeRecord;
      });
    },

    async unmergePatientRecords(actor, { mergeId, reason, clinicId }) {
      return store.runInTransaction((state) => {
        const targetClinic = clinicId || [...actor.clinicIds][0];
        assertPermission(state, actor, 'patients.update', { organizationId: actor.organizationId, clinicId: targetClinic, category: 'PATIENT' });
        const merge = (state.patientMerges || []).find((m) => m.id === mergeId && !m.reversedAt);
        if (!merge) throw new NotFoundError('Active patient merge record not found.');

        const source = state.patients.find((p) => p.id === merge.sourcePatientId);
        if (!source) throw new NotFoundError('Source patient not found.');

        const apptSet = new Set(merge.movedAppointmentIds);
        for (const a of state.appointments) if (apptSet.has(a.id)) a.patientId = source.id;

        const conSet = new Set(merge.movedConsultationIds);
        for (const c of state.consultations) if (conSet.has(c.id)) c.patientId = source.id;

        const invSet = new Set(merge.movedInvoiceIds);
        for (const i of state.invoices) if (invSet.has(i.id)) i.patientId = source.id;

        source.active = true;
        source.mergedIntoPatientId = null;
        source.version += 1;
        merge.reversedAt = new Date().toISOString();
        indexedPatientRef = null;

        recordAudit(state, {
          actor,
          clinicId: targetClinic,
          action: 'PATIENT_MERGE_REVERSED',
          resourceType: 'PATIENT_MERGE',
          resourceId: merge.id,
          reason: reason || 'Reversible merge rollback'
        });
        return merge;
      });
    },

    recommendSlots(actor, { clinicId, doctorId, date, durationMinutes = 15, preferredTime = '10:00', topK = 5 }) {
      return store.read((state) => {
        assertPermission(state, actor, 'appointments.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const clinic = state.clinics.find((c) => c.id === clinicId);
        if (!clinic) throw new NotFoundError('Clinic not found.');
        const dur = resolveDurationMinutes(durationMinutes, clinic.slotMinutes);
        const bm = getOrBuildAvailabilityBitmap(state, clinic, doctorId, date);
        const activeWaiting = state.queueEntries.filter((q) => q.clinicId === clinicId && q.status === 'WAITING').length;
        const waitEst = waitEstimator.estimateRange({ clinicId, doctorId }, activeWaiting);
        return {
          date,
          doctorId,
          bitmapBytes: bm.byteLength(),
          estimatedWaitRange: waitEst.display,
          recommendations: recommendAppointmentSlots({
            bitmap: bm,
            durationMinutes: dur,
            stepMinutes: clinic.slotMinutes,
            preferredMinute: parseTimeToMinutes(preferredTime),
            expectedWaitMinutes: waitEst.minMinutes,
            topK: Number(topK || 5)
          })
        };
      });
    },

    async autosaveConsultationDraft(actor, consultationId, dto) {
      return store.runInTransaction((state) => {
        const consult = state.consultations.find((c) => c.id === consultationId && c.organizationId === actor.organizationId);
        if (!consult) throw new NotFoundError('Consultation not found.');
        assertPermission(state, actor, 'consultations.create', {
          organizationId: actor.organizationId,
          clinicId: consult.clinicId,
          doctorId: consult.doctorId,
          category: 'MEDICAL'
        });
        if (consult.status !== 'DRAFT') {
          throw new ConflictError('Cannot autosave draft onto a finalized medical record.', 'CONSULTATION_LOCKED');
        }

        state.consultationDrafts = state.consultationDrafts || [];
        const existingDrafts = state.consultationDrafts.filter((d) => d.consultationId === consult.id);
        const currentRev = existingDrafts.length > 0 ? Math.max(...existingDrafts.map((d) => d.draftRevision)) : 0;

        if (dto.expectedDraftRevision !== undefined && Number(dto.expectedDraftRevision) !== currentRev) {
          throw new ConflictError(
            `Consultation draft conflict: expected revision ${dto.expectedDraftRevision}, server is at ${currentRev}.`,
            'OPTIMISTIC_LOCK_CONFLICT'
          );
        }

        const nextRev = currentRev + 1;
        const clinicalContent = {
          presentingComplaint: dto.presentingComplaint ?? consult.presentingComplaint ?? '',
          medicalHistory: dto.medicalHistory ?? consult.medicalHistory ?? '',
          examination: dto.examination ?? consult.examination ?? '',
          assessment: dto.assessment ?? consult.assessment ?? '',
          treatmentPlan: dto.treatmentPlan ?? consult.treatmentPlan ?? ''
        };
        Object.assign(consult, clinicalContent, {
          latestDraftRevision: nextRev,
          updatedAt: new Date().toISOString()
        });

        // Envelope-encrypt L4 clinical draft snapshot at rest
        const encryptedPayload = kms.encryptEnvelope(
          JSON.stringify(clinicalContent),
          'L4_HIGHLY_SENSITIVE_CLINICAL',
          consult.id
        );

        const draftRecord = {
          id: crypto.randomUUID(),
          consultationId: consult.id,
          draftRevision: nextRev,
          encryptedPayload,
          authorId: actor.userId,
          savedAt: consult.updatedAt
        };
        state.consultationDrafts.push(draftRecord);

        return {
          consultationId: consult.id,
          draftRevision: nextRev,
          savedAt: draftRecord.savedAt,
          encryptionKekVersion: encryptedPayload.kekVersion
        };
      });
    },

    getInventoryForecastAndReconciliation(actor, clinicId) {
      return store.read((state) => {
        assertPermission(state, actor, 'pharmacy.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const clinic = state.clinics.find((c) => c.id === clinicId);
        const refDate = getClinicBusinessDate(new Date(), clinic?.timezone || 'Asia/Hong_Kong');

        const forecasts = [];
        const reconciliations = [];
        for (const item of state.inventoryItems.filter((i) => i.active)) {
          const batches = state.stockBatches.filter((b) => b.clinicId === clinicId && b.inventoryItemId === item.id);
          const movements = state.stockMovements.filter((m) => m.clinicId === clinicId && m.inventoryItemId === item.id);
          forecasts.push(forecastStockReplenishment({ item, batches, movements, referenceDate: refDate }));
          reconciliations.push({
            itemId: item.id,
            code: item.code,
            name: item.name,
            ...reconcileInventoryLedger(batches, movements)
          });
        }

        return {
          referenceDate: refDate,
          allReconciled: reconciliations.every((r) => r.reconciled),
          forecasts,
          reconciliations
        };
      });
    },

    listJournalEntries(actor, { clinicId, cursor = null, limit = 50 }) {
      return store.read((state) => {
        assertPermission(state, actor, 'reports.financial.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const entries = (state.journalEntries || [])
          .filter((je) => !clinicId || je.clinicId === clinicId)
          .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
        return paginateByCursor(entries, { cursor, limit });
      });
    },

    async sealAuditBatchManifest(actor) {
      return store.runInTransaction((state) => {
        const clinicId = [...actor.clinicIds][0];
        assertPermission(state, actor, 'reports.audit.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        state.auditManifests = state.auditManifests || [];
        const lastTo = state.auditManifests.reduce((mx, m) => Math.max(mx, m.toSequence), 0);
        const unsealed = state.auditLogs.filter((e) => (e.eventSequence || 0) > lastTo);
        if (unsealed.length === 0) {
          return { sealed: false, manifestsCount: state.auditManifests.length };
        }
        const manifest = createSignedAuditBatchManifest(unsealed, {
          batchSequence: state.auditManifests.length + 1
        });
        state.auditManifests.push(manifest);
        return { sealed: true, manifest };
      });
    },

    verifySystemAuditAndIntegrity(actor) {
      return store.read((state) => {
        const clinicId = [...actor.clinicIds][0];
        assertPermission(state, actor, 'settings.read', { organizationId: actor.organizationId, clinicId, category: 'GENERAL' });
        const integrity = runFullIntegritySuite(state);
        const auditVerification = verifyAuditChainAndManifests(
          state.auditLogs.filter((e) => e.eventSequence !== undefined),
          state.auditManifests || []
        );
        const anomalies = anomalyMonitor.evaluateCurrentWindow();
        return {
          version: '2.0.0',
          integrity,
          auditVerification,
          anomalies,
          reportProjectionsFreshness: state.reportProjections?.freshnessLabel || formatHktFreshness()
        };
      });
    }
  };
}
