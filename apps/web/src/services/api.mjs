export class CnsApiClient {
  constructor() {
    this.csrfToken = '';
    this.eventSource = null;
  }

  setCsrfToken(token) {
    this.csrfToken = token || '';
  }

  async request(path, { method = 'GET', body = undefined, idempotencyKey = undefined, signal = undefined } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (this.csrfToken && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      headers['X-CSRF-Token'] = this.csrfToken;
    }
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Request failed (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      err.code = data?.error?.code || 'HTTP_ERROR';
      throw err;
    }
    if (data?.csrfToken) this.csrfToken = data.csrfToken;
    return data;
  }

  connectRealtime(onClinicEvent) {
    this.disconnectRealtime();
    if (typeof EventSource === 'undefined') return;
    try {
      const es = new EventSource('/api/v1/events');
      const events = [
        'queue.created', 'queue.updated', 'queue.completed',
        'appointment.created', 'appointment.updated',
        'bill.created', 'bill.paid', 'stock.low',
        'lab.result.ready', 'notification.created'
      ];
      for (const evName of events) {
        es.addEventListener(evName, (e) => {
          try {
            onClinicEvent(evName, JSON.parse(e.data || '{}'));
          } catch {}
        });
      }
      this.eventSource = es;
    } catch {}
  }

  disconnectRealtime() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}
