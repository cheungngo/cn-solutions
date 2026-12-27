# CN Solutions — Clinic Management System (v1.0.0)

**CN Solutions** (`CNS`) is a modular, multi-clinic management and Electronic Medical Record (EMR) web application constructed exclusively from the functional audit and architectural implementation plan specifications.

## Core Capabilities

- **8 Primary Operational Modules** with single-key keyboard mnemonics (IME-safe):
  - `A` **預約資料 (Appointments & Front Desk)**: 11 sub-tabs (`1` Current Queue with 17-action dispatch bar, `2` Today's Appointments, `3` 5-minute Appointment Log, `4` Weekly 15-minute Matrix, `5` Quick Patient Registration, `6` Insurance Preapproval, `7` Voice Messages, `8` Public Holidays, `9` Patient Recall, `0` Laboratory Tracking, `-` Batch Appointment Reminders).
  - `C` **診症 (Clinical Consultation & EMR)**: Context- and permission-gated 3-pane clinical workspace with Presenting Complaint, Examination, HKCTT Diagnosis coding, Prescription builder, Lab Orders, Medical Certificates/Referral Letters, Draft Billing, locked finalization (Version 1), and versioned authorized amendments (Version 2+).
  - `D` **藥庫資料 (Pharmacy)**: Shared inventory ledger with FEFO (First Expiry, First Out) batch allocation, non-negative atomic stock enforcement, weighted-average valuation, Dangerous Drugs (`DD`) register, stock-in/out histories, and dispensing labels.
  - `R` **報告 (Reporting & Audit Trail)**: 9 report tabs powered by a unified 25-report catalog covering Clinic/Doctor Daily, Monthly, and Custom Range matrices, Management Income reports, server-timestamped Audit Trail (`審查記錄報告`), POS Terminal Reconciliation, CSV exports, and print views.
  - `P` **病人資料 (Patient Master Index)**: Unified priority-ranked search (via `POST /api/v1/patients/search`), 11-field Advanced Search, atomic `CNS-00000001` patient numbering, duplicate detection, optimistic locking (`version`), AES-256-GCM sensitive identifier protection, and 5-section demographics/addresses/emergency/consent/insurance form.
  - `E` **支出資料 (Expenses & Accounts Payable)**: Split-screen Expenses Ledger (`X`) and Accounts Payable (`U`) with one-click payable settlement reconciliation.
  - `I` **倉庫資料 (Warehouse)**: Consumables and general supplies inventory sharing the immutable movement ledger (remediating the legacy duplicate `總成本` column defect).
  - `G` **管理設定 (Administration)**: All 14 leaf configuration pages covering Clinics (`PH303A`, `TOP2001`, `TST`), Doctors (6 configured practitioners), Users (MFA/TOTP + clinic/doctor scope + medical-record privacy locks), Role Templates, Printers (9 presets), Payment Accounts, Charge Items, Appointment Presets, Laboratory Catalog, Doctor & Global Medical Dictionaries, Address Book, Document Templates, and Program Settings (HKCTT toggles, edit-window policy, Zero-AR mode, and 13 system utilities).
- **Trilingual UI**: Traditional Chinese (`中文繁體`, default), Simplified Chinese (`中文简体`), and `English`, with `Asia/Hong_Kong` timezone and `HKD` integer-cent monetary precision.
- **Security Posture**: HTTPS-only Nginx TLS 1.2/1.3 reverse proxy configuration, HTTP-only session cookies, CSRF header enforcement, RFC 6238 TOTP + SMS MFA, server-enforced RBAC + clinic/doctor data scope, idempotency keys on consequential mutations, and append-only audit logging.

## Quick Start (Zero External Dependencies Required — Node >= 18)

```bash
# 1. Build the standalone web SPA bundle into apps/web/dist
npm run build

# 2. Run the 24-case automated unit, integration, and workflow test suite (T001-T024)
npm test

# 3. Reset/seed synthetic clinic dataset (optional; auto-seeded on first start)
npm run seed

# 4. Launch the CN Solutions API + Web Server on http://127.0.0.1:3000
npm start
```

## Demo Accounts (Synthetic Development Credentials)

All seeded accounts use password `CnsDemo!2026`:

| Username | Role Template | Medical Records Access | MFA | Scope |
|---|---|---|---|---|
| `drcheung` | `Psychiatrist` | Permitted (linked to `DR CHEUNG`) | Off | `PH303A`, `TOP2001`, `TST` |
| `admin` | `Admin` | Restricted (`restrictMedicalRecords: true`) | Off | `PH303A`, `TOP2001`, `TST` |
| `reception` | `Receptionist` | Restricted | Off | `PH303A`, `TOP2001`, `TST` |
| `pharmacist` | `Pharmacist` | Restricted | Off | `PH303A`, `TOP2001`, `TST` |
| `accountant` | `Accountant` | Restricted | Off | `PH303A`, `TOP2001`, `TST` |
| `mfauser` | `Psychiatrist` | Permitted | **Enabled** (TOTP / dev OTP `246810`) | `PH303A`, `TOP2001` |

## Repository Structure

```text
cn-solutions/
├── apps/
│   ├── api/            # Modular monolith /api/v1 backend, RBAC, SSE events & transactional store
│   ├── web/            # Trilingual SPA source + pre-built apps/web/dist bundle
│   └── worker/         # Background jobs (reminders, inventory reconciliation, outbox, finance checks)
├── packages/
│   ├── contracts/      # API v1 endpoint definitions
│   ├── localization/   # zh-Hant, zh-Hans & en dictionaries
│   ├── permissions/    # 10-node permission tree, role templates & canAccess() policy engine
│   ├── shared-types/   # Domain enums, events & TypeScript definitions
│   ├── ui/             # Theme tokens & HKD currency formatting
│   ├── utilities/      # Deterministic scheduling, FEFO, queue, invoice, report & template engines
│   └── validation/     # Payload & business-rule validators
├── database/
│   ├── prisma/         # PostgreSQL schema.prisma, migrations (btree_gist overlap constraint) & seed
│   ├── functions/      # Atomic PostgreSQL sequence & stock-deduction functions
│   └── reports/        # Financial & inventory SQL reconciliation views
├── infrastructure/     # Dockerfiles, HTTPS-only Nginx reverse proxy, healthcheck & backup scripts
├── tests/              # Unit, HTTP API integration & end-to-end clinical workflow tests (T001-T024)
└── docs/               # Architecture, database, API v1, workflow & operator documentation
```
