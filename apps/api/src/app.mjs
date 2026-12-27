import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TransactionalStore } from './database/store.mjs';
import { createCnsDomainEngine } from './modules/engine.mjs';
import { HttpError } from './common/errors.mjs';
import { validateApplicationStartup } from './bootstrap/validate-startup.mjs';
import { createSecurityMiddleware, SECURITY_RESPONSE_HEADERS } from './middleware/security-pipeline.mjs';
import { serializeSafeCsv } from '../../../packages/security/src/document-security.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIST_DIR = path.resolve(__dirname, '../../web/dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

async function readJsonBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw new HttpError(413, 'PAYLOAD_TOO_LARGE', `Request body exceeds ${maxBytes} bytes.`);
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...SECURITY_RESPONSE_HEADERS,
    ...extraHeaders
  });
  res.end(body);
}

export function createCnsServer({ storeOptions = {}, env = process.env, rateLimitOptions = {} } = {}) {
  const config = validateApplicationStartup(env);
  const security = createSecurityMiddleware({
    capacity: rateLimitOptions.capacity ?? config.rateLimitCapacity,
    refillRatePerSec: rateLimitOptions.refillRatePerSec ?? config.rateLimitRefillPerSec
  });

  const defaultDataFile = env.CNS_DATA_FILE || path.resolve(__dirname, '../data/cns-store.json');
  const store = new TransactionalStore({
    filePath: storeOptions.inMemory ? null : (storeOptions.filePath || defaultDataFile),
    inMemory: Boolean(storeOptions.inMemory),
    initialDate: storeOptions.initialDate
  });
  const engine = createCnsDomainEngine(store);
  const sseClients = new Set();

  store.events.on('clinic-event', (ev) => {
    for (const client of sseClients) {
      if (!ev.clinicId || client.user.clinicIds.has(ev.clinicId)) {
        client.res.write(`event: ${ev.eventType}\ndata: ${JSON.stringify({ eventType: ev.eventType, clinicId: ev.clinicId, emittedAt: ev.emittedAt })}\n\n`);
      }
    }
  });

  const server = http.createServer(async (req, res) => {
    const startedMs = performance.now();
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';
    let requestId = 'req';

    try {
      req.setTimeout(config.requestTimeoutMs);
      const cookies = parseCookies(req.headers.cookie);
      const subjectKey = cookies.cns_sid || req.socket?.remoteAddress || 'anon';
      const gate = security.enforceRateLimitAndHeaders(req, pathname, subjectKey);
      requestId = gate.requestId;

      if (pathname === '/api/v1/health' && method === 'GET') {
        return sendJson(res, 200, {
          status: 'ok',
          app: 'CN Solutions',
          version: '2.0.0',
          mode: config.mode,
          timestamp: new Date().toISOString()
        });
      }

      if (pathname === '/api/v1/auth/login' && method === 'POST') {
        const body = await readJsonBody(req, config.maxPayloadBytes);
        const out = await engine.login({
          username: body.username,
          password: body.password,
          ipAddress: req.socket.remoteAddress || '',
          userAgent: req.headers['user-agent'] || ''
        });
        security.logger.log('INFO', 'auth.login', { requestId, method, path: pathname, statusCode: 200, outcome: out.mfaRequired ? 'MFA_CHALLENGE' : 'AUTHENTICATED' });
        if (out.mfaRequired) return sendJson(res, 200, out);
        const secureFlag = config.isProduction || env.CNS_COOKIE_SECURE === 'true' ? '; Secure' : '';
        return sendJson(
          res,
          200,
          { mfaRequired: false, csrfToken: out.csrfToken, user: out.user },
          { 'Set-Cookie': `cns_sid=${out.sessionToken}; HttpOnly; Path=/; SameSite=Strict${secureFlag}` }
        );
      }

      if (pathname === '/api/v1/auth/mfa/verify' && method === 'POST') {
        const body = await readJsonBody(req, config.maxPayloadBytes);
        const out = await engine.verifyMfa({
          challengeToken: body.challengeToken,
          code: body.code,
          ipAddress: req.socket.remoteAddress || '',
          userAgent: req.headers['user-agent'] || ''
        });
        const secureFlag = config.isProduction || env.CNS_COOKIE_SECURE === 'true' ? '; Secure' : '';
        return sendJson(
          res,
          200,
          { csrfToken: out.csrfToken, user: out.user },
          { 'Set-Cookie': `cns_sid=${out.sessionToken}; HttpOnly; Path=/; SameSite=Strict${secureFlag}` }
        );
      }

      if (pathname === '/api/v1/auth/forgot-password' && method === 'POST') {
        return sendJson(res, 200, { ok: true, message: 'Password reset request logged for clinic administrator verification.' });
      }

      if (pathname.startsWith('/api/v1/')) {
        const bearer = (req.headers.authorization || '').startsWith('Bearer ')
          ? req.headers.authorization.slice(7).trim()
          : '';
        const rawToken = bearer || cookies.cns_sid;
        const { session, user } = engine.authenticateToken(rawToken);

        if (!bearer && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
          const csrfHeader = req.headers['x-csrf-token'];
          if (!csrfHeader || csrfHeader !== session.csrfToken) {
            throw new HttpError(403, 'CSRF_INVALID', 'Missing or invalid X-CSRF-Token header.');
          }
        }

        const idemKey = req.headers['idempotency-key'] || null;

        if (pathname === '/api/v1/events' && method === 'GET') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-store',
            Connection: 'keep-alive'
          });
          res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, version: '2.0.0' })}\n\n`);
          const client = { res, user };
          sseClients.add(client);
          req.on('close', () => sseClients.delete(client));
          return;
        }

        if (pathname === '/api/v1/auth/me' && method === 'GET') {
          return sendJson(res, 200, { csrfToken: session.csrfToken, user: engine.getMe(user) });
        }
        if (pathname === '/api/v1/auth/permissions' && method === 'GET') {
          return sendJson(res, 200, { permissions: [...user.permissions], roles: user.roles });
        }
        if (pathname === '/api/v1/auth/logout' && method === 'POST') {
          await engine.logout(rawToken, user);
          return sendJson(res, 200, { ok: true }, { 'Set-Cookie': 'cns_sid=; HttpOnly; Path=/; Max-Age=0' });
        }
        if (pathname === '/api/v1/auth/change-password' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.changePassword(user, body));
        }
        if (pathname === '/api/v1/dashboard' && method === 'GET') {
          const clinicId = url.searchParams.get('clinicId') || [...user.clinicIds][0];
          return sendJson(res, 200, engine.getDashboardSummary(user, clinicId));
        }

        // Patients + Duplicate Detection + Audited Reversible Merge
        if (pathname === '/api/v1/patients/search' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.searchPatients(user, body));
        }
        if (pathname === '/api/v1/patients/check-duplicates' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, engine.checkPatientDuplicates(user, body));
        }
        if (pathname === '/api/v1/patients/merge' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.mergePatientRecords(user, body));
        }
        if (pathname === '/api/v1/patients/unmerge' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.unmergePatientRecords(user, body));
        }
        if (pathname === '/api/v1/patients' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.createPatient(user, body));
        }
        const patientMatch = /^\/api\/v1\/patients\/([^/]+)(?:\/([^/]+))?$/.exec(pathname);
        if (patientMatch) {
          const [, patientId, sub] = patientMatch;
          if (!sub && method === 'GET') {
            return sendJson(res, 200, engine.getPatientById(user, patientId, url.searchParams.get('clinicId')));
          }
          if (!sub && method === 'PATCH') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 200, await engine.updatePatient(user, patientId, body));
          }
          if (sub === 'call-logs' && method === 'POST') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 201, await engine.addPatientCallLog(user, patientId, body));
          }
          if (sub === 'recalls' && method === 'POST') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 201, await engine.mutateFrontDeskItem(user, 'recall', 'save', { ...body, patientId }));
          }
        }

        // Appointments + Bitmap Slot Recommendation
        if (pathname === '/api/v1/appointments/available-slots' && method === 'GET') {
          return sendJson(res, 200, engine.getAvailableSlots(user, {
            clinicId: url.searchParams.get('clinicId'),
            doctorId: url.searchParams.get('doctorId'),
            date: url.searchParams.get('date'),
            durationMinutes: url.searchParams.get('durationMinutes') || 15
          }));
        }
        if (pathname === '/api/v1/appointments/recommend-slots' && method === 'GET') {
          return sendJson(res, 200, engine.recommendSlots(user, {
            clinicId: url.searchParams.get('clinicId'),
            doctorId: url.searchParams.get('doctorId'),
            date: url.searchParams.get('date'),
            durationMinutes: url.searchParams.get('durationMinutes') || 15,
            preferredTime: url.searchParams.get('preferredTime') || '10:00'
          }));
        }
        if (pathname === '/api/v1/appointments' && method === 'GET') {
          return sendJson(res, 200, engine.listAppointments(user, {
            clinicId: url.searchParams.get('clinicId'),
            doctorId: url.searchParams.get('doctorId'),
            date: url.searchParams.get('date'),
            startDate: url.searchParams.get('startDate'),
            endDate: url.searchParams.get('endDate')
          }));
        }
        if (pathname === '/api/v1/appointments' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.createAppointment(user, body, idemKey));
        }
        const apptMatch = /^\/api\/v1\/appointments\/([^/]+)(?:\/([^/]+))?$/.exec(pathname);
        if (apptMatch) {
          const [, apptId, action] = apptMatch;
          if (!action && method === 'PATCH') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 200, await engine.updateAppointment(user, apptId, body));
          }
          if (action === 'cancel' && method === 'POST') {
            return sendJson(res, 200, await engine.updateAppointment(user, apptId, { status: 'CANCELLED' }));
          }
          if (action === 'confirm' && method === 'POST') {
            return sendJson(res, 200, await engine.updateAppointment(user, apptId, { status: 'CONFIRMED' }));
          }
          if (action === 'check-in' && method === 'POST') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 201, await engine.checkInPatient(user, { ...body, appointmentId: apptId }, idemKey));
          }
        }

        if (pathname === '/api/v1/front-desk' && method === 'GET') {
          return sendJson(res, 200, engine.getFrontDeskCollections(user, url.searchParams.get('clinicId')));
        }
        if (pathname === '/api/v1/front-desk' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.mutateFrontDeskItem(user, body.kind, body.op || 'save', body.data || {}));
        }

        // Queue
        if (pathname === '/api/v1/queue' && method === 'GET') {
          return sendJson(res, 200, engine.listQueue(user, {
            clinicId: url.searchParams.get('clinicId'),
            doctorId: url.searchParams.get('doctorId'),
            includeCompleted: url.searchParams.get('includeCompleted') === 'true',
            businessDate: url.searchParams.get('businessDate')
          }));
        }
        if (pathname === '/api/v1/queue/check-in' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.checkInPatient(user, body, idemKey));
        }
        const queueMatch = /^\/api\/v1\/queue\/([^/]+)\/([^/]+)$/.exec(pathname);
        if (queueMatch && (method === 'POST' || method === 'PATCH')) {
          const [, queueId, action] = queueMatch;
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.updateQueueState(user, queueId, action, body));
        }

        // Consultations + Versioned Draft Autosave
        if (pathname === '/api/v1/consultations' && method === 'GET') {
          return sendJson(res, 200, engine.listConsultations(user, {
            clinicId: url.searchParams.get('clinicId'),
            patientId: url.searchParams.get('patientId'),
            doctorId: url.searchParams.get('doctorId')
          }));
        }
        if (pathname === '/api/v1/consultations' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.createOrSaveDraftConsultation(user, body));
        }
        const consultMatch = /^\/api\/v1\/consultations\/([^/]+)(?:\/([^/]+))?$/.exec(pathname);
        if (consultMatch) {
          const [, consultId, sub] = consultMatch;
          if (!sub && method === 'PATCH') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 200, await engine.createOrSaveDraftConsultation(user, { ...body, id: consultId }));
          }
          if (sub === 'drafts' && method === 'POST') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 200, await engine.autosaveConsultationDraft(user, consultId, body));
          }
          if (sub === 'finalize' && method === 'POST') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 200, await engine.finalizeConsultation(user, consultId, body));
          }
          if (sub === 'amendments' && method === 'POST') {
            const body = await readJsonBody(req, config.maxPayloadBytes);
            return sendJson(res, 200, await engine.amendConsultation(user, consultId, body));
          }
        }

        // Documents
        if (pathname === '/api/v1/documents/render' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.renderDocument(user, body));
        }

        // Inventory, Forecasting & Reconciliation
        if (pathname === '/api/v1/inventory/items' && method === 'GET') {
          return sendJson(res, 200, engine.listInventory(user, {
            clinicId: url.searchParams.get('clinicId'),
            domain: url.searchParams.get('domain') || 'PHARMACY',
            keyword: url.searchParams.get('keyword') || '',
            includeInactive: url.searchParams.get('includeInactive') === 'true',
            dangerousOnly: url.searchParams.get('dangerousOnly') === 'true',
            reorderOnly: url.searchParams.get('reorderOnly') === 'true'
          }));
        }
        if (pathname === '/api/v1/inventory/forecast' && method === 'GET') {
          return sendJson(res, 200, engine.getInventoryForecastAndReconciliation(user, url.searchParams.get('clinicId')));
        }
        if (pathname === '/api/v1/inventory/items' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.saveInventoryItem(user, body));
        }
        if (pathname.startsWith('/api/v1/inventory/items/') && method === 'PATCH') {
          const itemId = pathname.split('/').pop();
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.saveInventoryItem(user, { ...body, id: itemId }));
        }
        if (pathname === '/api/v1/inventory/stock-in' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.stockIn(user, body, idemKey));
        }
        if (pathname === '/api/v1/inventory/stock-out' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.stockOut(user, body, idemKey));
        }
        if (pathname === '/api/v1/inventory/movements' && method === 'GET') {
          return sendJson(res, 200, engine.listStockMovements(user, {
            clinicId: url.searchParams.get('clinicId'),
            domain: url.searchParams.get('domain') || 'PHARMACY',
            direction: url.searchParams.get('direction') || 'ALL'
          }));
        }
        if (pathname === '/api/v1/pharmacy/controlled-drugs' && method === 'GET') {
          return sendJson(res, 200, engine.listControlledDrugsRegister(user, url.searchParams.get('clinicId')));
        }
        if (pathname === '/api/v1/dispensations' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.dispensePrescription(user, body, idemKey || body.idempotencyKey));
        }

        // Billing, Double-Entry Journal, Expenses & AP
        if (pathname === '/api/v1/finance/journal' && method === 'GET') {
          return sendJson(res, 200, engine.listJournalEntries(user, {
            clinicId: url.searchParams.get('clinicId'),
            cursor: url.searchParams.get('cursor'),
            limit: url.searchParams.get('limit') || 50
          }));
        }
        if (pathname === '/api/v1/invoices' && method === 'GET') {
          return sendJson(res, 200, engine.listInvoices(user, {
            clinicId: url.searchParams.get('clinicId'),
            patientId: url.searchParams.get('patientId'),
            outstandingOnly: url.searchParams.get('outstandingOnly') === 'true'
          }));
        }
        if (pathname === '/api/v1/invoices' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.createAndIssueInvoice(user, body, idemKey));
        }
        const invMatch = /^\/api\/v1\/invoices\/([^/]+)\/([^/]+)$/.exec(pathname);
        if (invMatch && method === 'POST') {
          const [, invId, sub] = invMatch;
          const body = await readJsonBody(req, config.maxPayloadBytes);
          if (sub === 'payments') {
            return sendJson(res, 201, await engine.recordPayment(user, invId, body, idemKey || body.idempotencyKey));
          }
          if (sub === 'void') {
            return sendJson(res, 200, await engine.voidInvoice(user, invId, body));
          }
        }
        const payMatch = /^\/api\/v1\/payments\/([^/]+)\/refunds$/.exec(pathname);
        if (payMatch && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.refundPayment(user, payMatch[1], body, idemKey || body.idempotencyKey));
        }

        if (pathname === '/api/v1/expenses' && method === 'GET') {
          return sendJson(res, 200, engine.listExpenses(user, {
            clinicId: url.searchParams.get('clinicId'),
            year: url.searchParams.get('year'),
            month: url.searchParams.get('month')
          }));
        }
        if (pathname === '/api/v1/expenses' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 201, await engine.saveExpense(user, body));
        }
        if (pathname.startsWith('/api/v1/expenses/') && method === 'DELETE') {
          const expId = pathname.split('/').pop();
          return sendJson(res, 200, await engine.deleteExpense(user, expId, url.searchParams.get('clinicId')));
        }
        if (pathname === '/api/v1/accounts-payable' && method === 'GET') {
          return sendJson(res, 200, engine.listAccountsPayable(user, {
            clinicId: url.searchParams.get('clinicId'),
            year: url.searchParams.get('year'),
            month: url.searchParams.get('month'),
            unsettledOnly: url.searchParams.get('unsettledOnly') === 'true'
          }));
        }
        if (pathname === '/api/v1/accounts-payable' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.saveOrSettlePayable(user, body));
        }

        // Reports, Formula-Safe CSV Export, Signed Audit Batches, Integrity & Anomaly Engine
        if (pathname === '/api/v1/reports/catalog' && method === 'GET') {
          return sendJson(res, 200, engine.getReportCatalog(user, {
            scope: url.searchParams.get('scope') || 'CLINIC',
            period: url.searchParams.get('period') || 'DAILY'
          }));
        }
        if (pathname === '/api/v1/reports/generate' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.generateReport(user, body));
        }
        if (pathname === '/api/v1/reports/export' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          const rep = await engine.generateReport(user, { ...body, isExport: true });
          return sendJson(res, 200, { ...rep, csv: serializeSafeCsv(rep.columns, rep.rows) });
        }
        if (pathname === '/api/v1/audit-logs' && method === 'GET') {
          return sendJson(res, 200, engine.listAuditLogs(user, {
            clinicId: url.searchParams.get('clinicId'),
            actionFilter: url.searchParams.get('action') || '',
            usernameFilter: url.searchParams.get('username') || '',
            startDate: url.searchParams.get('startDate') || '',
            endDate: url.searchParams.get('endDate') || ''
          }));
        }
        if (pathname === '/api/v1/audit-logs/seal-batch' && method === 'POST') {
          return sendJson(res, 201, await engine.sealAuditBatchManifest(user));
        }
        if (pathname === '/api/v1/system/integrity' && method === 'GET') {
          return sendJson(res, 200, engine.verifySystemAuditAndIntegrity(user));
        }

        // Settings
        if (pathname === '/api/v1/settings' && method === 'GET') {
          return sendJson(res, 200, engine.getAdministrationBundle(user, url.searchParams.get('clinicId')));
        }
        if (pathname === '/api/v1/settings' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.saveAdministrationEntity(user, body.section, body.data || {}));
        }
        if (pathname === '/api/v1/settings/utilities' && method === 'POST') {
          const body = await readJsonBody(req, config.maxPayloadBytes);
          return sendJson(res, 200, await engine.executeProgramUtility(user, body));
        }

        throw new HttpError(404, 'API_ROUTE_NOT_FOUND', `Unknown API endpoint: ${method} ${pathname}`);
      }

      // Static SPA Asset Serving
      let filePath = path.join(WEB_DIST_DIR, pathname === '/' ? 'index.html' : pathname);
      if (!filePath.startsWith(WEB_DIST_DIR)) {
        res.writeHead(403, SECURITY_RESPONSE_HEADERS);
        return res.end('Forbidden');
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(WEB_DIST_DIR, 'index.html');
      }
      if (fs.existsSync(filePath)) {
        const ext = path.extname(filePath);
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          ...SECURITY_RESPONSE_HEADERS
        });
        return fs.createReadStream(filePath).pipe(res);
      }

      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_RESPONSE_HEADERS });
      res.end('CN Solutions web bundle not built yet. Run: npm run build');
    } catch (err) {
      const statusCode = err instanceof HttpError || err?.statusCode ? (err.statusCode || 400) : 500;
      security.logger.log(statusCode >= 500 ? 'ERROR' : 'WARN', 'http.error', {
        requestId,
        method,
        path: pathname,
        statusCode,
        durationMs: Math.round(performance.now() - startedMs)
      });

      const extra = err?.retryAfterSeconds ? { 'Retry-After': String(err.retryAfterSeconds) } : {};
      if (err instanceof HttpError || err?.statusCode) {
        return sendJson(
          res,
          statusCode,
          { error: { code: err.code || 'BAD_REQUEST', message: err.message, fieldErrors: err.fieldErrors || undefined } },
          extra
        );
      }
      console.error('[CN Solutions API Error]', err);
      return sendJson(res, 500, { error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected server error occurred.' } });
    }
  });

  return { server, store, engine, security, config };
}
