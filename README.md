# CN Solutions — Clinic Management System (v2.0.0)

**CN Solutions** (`CNS v2.0.0`) is a fault-tolerant, data-integrity-focused multi-clinic management and psychiatric/specialist Electronic Medical Record (EMR) platform built on a modular monolith architecture.

## What's New in v2.0.0 (Algorithm, Codebase & Cybersecurity Upgrade)

1. **Architecture & Explicit Domain Boundaries (`packages/*` & `apps/api/src/*`)**:
   - Dedicated workspace libraries: `@cns/algorithms`, `@cns/domain`, `@cns/database`, `@cns/transactions`, `@cns/security`, `@cns/audit`, `@cns/integrity`, `@cns/observability`, `@cns/configuration`, `@cns/permissions`, `@cns/localization`, `@cns/validation`, `@cns/contracts`, `@cns/shared-types`, and `@cns/ui`.
   - Per-module separation (`controller`, `service`, `repository`, `validator`, `events`, `errors`, `types`) across all clinical and operational modules, plus startup configuration enforcement (`apps/api/src/bootstrap/`) that refuses to start in production if PostgreSQL, strong KEK/signing secrets, or non-demo settings are absent.
2. **Algorithm Upgrades (`@cns/algorithms`)**:
   - **Multi-Stage Indexed Patient Search**: Full/half-width NFKC normalization, `+852` phone folding, Traditional/Simplified Chinese equivalence, order-insensitive English tokens, O(log n) B-tree & prefix candidate retrieval (`PatientSearchIndex`), and 1000..300 priority ranking (<50 ms p95 at 10,000+ patients).
   - **Two-Stage Weighted Duplicate Detection & Reversible Merge**: `0.45*Identity + 0.20*Phone + 0.15*DOB + 0.15*Name + 0.05*Address` with exact-ID mandatory warning, contradictory-ID veto, and audited reversible `merge`/`unmerge` endpoints.
   - **Interval Scheduling, 288-Bit Availability Bitmap & Slot Recommendations**: O(n) half-open `[start, end)` interval subtraction, 36-byte (`288` five-minute slots) derived doctor/day bitmaps (`78,840` bytes for 6 doctors × 365 days), and explainable slot scoring.
   - **Stable Binary-Heap Priority Queue & EWMA Wait Estimation**: Clinician-assigned urgency + appointment eligibility ordering (never using psychiatric diagnosis to deprioritize), formal transition-audited lifecycle state machine, and EWMA (`α = 0.25`) waiting-time range estimation.
   - **Immutable EMR Lifecycle & Versioned Draft Autosave**: Envelope-encrypted `consultation_drafts` (`draftRevision`), immutable `consultation_versions` & `prescription_versions`, universal optimistic concurrency, and 1.5s debounced autosave status indicator without browser `localStorage`.
   - **Transactional FEFO, Stock Reconciliation & Replenishment Forecasting**: Deterministic batch lock ordering, quarantined/recalled/reserved/expired stock exclusion, movement-ledger reconciliation, and 7d/30d/90d reorder-point & stockout forecasting.
   - **Double-Entry Accounting Journal & Incremental Reporting Projections**: Balanced general ledger (`Total Debits === Total Credits`), non-destructive reversal entries, deterministic Largest-Remainder rounding, and incremental report projections with HKT freshness timestamps.
   - **Transactional Outbox**: Capped exponential backoff with full jitter (`random(0, min(MaxDelay, BaseDelay * 2^Attempt))`), dead-letter handling, and abandoned-lock crash recovery.
3. **10-Layer Defensive Cybersecurity, Integrity & Anomaly Detection**:
   - L0–L4 data classification & KMS envelope encryption (`KEK` wrapping per-record `DEK`s with key rotation preserving historical decryption).
   - Strict response minimization (`PatientSearchResult`, `PatientQueueSummary`, `PatientBillingSummary`) and allowlisted PII-redacting `StructuredSecurityLogger` (`0` clinical fields logged).
   - Tamper-evident hash-chained `AuditEvent` sequence + HMAC-signed batch manifests, 15 automated invariants (`INT-001`–`INT-015`), and Observation-Only Median/MAD (`0.6745`) anomaly detection.
   - Cost-weighted Token-Bucket API rate limiting, formula-safe CSV exports, opaque encrypted document keys, 5-zone Docker network isolation, WAL PITR backup scripts, 12-step signed disaster-recovery validator, CycloneDX SBOM generator, and signed artifact verification.

## Quick Start (Node >= 18, Zero External Install Required)

```bash
npm run build            # Compile standalone SPA bundle into apps/web/dist
npm test                 # Execute 250+ automated unit, concurrency, security, integrity, perf, recovery & E2E tests
npm run recovery:verify  # Run 12-step automated disaster recovery validation & output signed report
npm run sbom             # Generate CycloneDX 1.5 Software Bill of Materials
npm start                # Launch CN Solutions v2.0.0 on http://127.0.0.1:3000
```

## Synthetic Demo Accounts (Development Mode Only — `CnsDemo!2026`)

`drcheung` (`Psychiatrist`), `admin` (`Admin`, medical records restricted), `reception` (`Receptionist`), `pharmacist` (`Pharmacist`), `accountant` (`Accountant`), `mfauser` (`Psychiatrist` with RFC 6238 TOTP / dev OTP `246810`).
