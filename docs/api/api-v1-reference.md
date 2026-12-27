# CN Solutions — REST & Real-Time API (`/api/v1`)

All state-changing endpoints require an authenticated session (`cns_sid` cookie + `X-CSRF-Token` header, or `Authorization: Bearer`). Consequential writes accept an `Idempotency-Key` header.

- **Auth**: `POST /api/v1/auth/login`, `POST /api/v1/auth/mfa/verify`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `POST /api/v1/auth/change-password`, `POST /api/v1/auth/forgot-password`, `GET /api/v1/auth/permissions`
- **Real-Time Events**: `GET /api/v1/events` (Server-Sent Events scoped to authorized clinics)
- **Patients**: `POST /api/v1/patients/search`, `POST /api/v1/patients`, `GET /api/v1/patients/:id`, `PATCH /api/v1/patients/:id`, `POST /api/v1/patients/:id/call-logs`, `POST /api/v1/patients/:id/recalls`
- **Appointments & Queue**: `GET/POST /api/v1/appointments`, `PATCH /api/v1/appointments/:id`, `POST /api/v1/appointments/:id/{confirm|cancel|check-in}`, `GET /api/v1/appointments/available-slots`, `GET /api/v1/queue`, `POST /api/v1/queue/check-in`, `POST /api/v1/queue/:id/{call|start-consultation|complete-task|complete|cancel}`, `PATCH /api/v1/queue/:id/memo`
- **Consultations & Documents**: `GET/POST /api/v1/consultations`, `PATCH /api/v1/consultations/:id`, `POST /api/v1/consultations/:id/finalize`, `POST /api/v1/consultations/:id/amendments`, `POST /api/v1/documents/render`
- **Inventory & Dispensing**: `GET/POST /api/v1/inventory/items`, `PATCH /api/v1/inventory/items/:id`, `POST /api/v1/inventory/stock-in`, `POST /api/v1/inventory/stock-out`, `GET /api/v1/inventory/movements`, `GET /api/v1/pharmacy/controlled-drugs`, `POST /api/v1/dispensations`
- **Finance & Reports**: `GET/POST /api/v1/invoices`, `POST /api/v1/invoices/:id/{payments|void}`, `POST /api/v1/payments/:id/refunds`, `GET/POST /api/v1/expenses`, `GET/POST /api/v1/accounts-payable`, `GET /api/v1/reports/catalog`, `POST /api/v1/reports/{generate|export}`, `GET /api/v1/audit-logs`
- **Administration**: `GET/POST /api/v1/settings`, `POST /api/v1/settings/utilities`
