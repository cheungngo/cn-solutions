# CN Solutions — Modular Monolith Architecture

CN Solutions implements 8 user-facing clinical and administrative modules backed by 15 reusable domain engines inside a single transactional backend boundary:

1. **Identity & Session Engine**: Password verification (`scrypt` / Argon2-compatible envelope), RFC 6238 TOTP & SMS OTP multi-factor verification, HTTP-only `SameSite=Strict` cookies, and `X-CSRF-Token` enforcement.
2. **Permission & Scope Engine**: Server-enforced RBAC combined with organization, clinic (`PH303A`, `TOP2001`, `TST`), doctor, and data-category (`GENERAL`, `PATIENT`, `MEDICAL`) privacy locks.
3. **Patient Master Engine**: Atomic sequence allocation (`CNS-00000001`), NFKC search normalization with priority ranking, duplicate detection, AES-256-GCM field encryption, and optimistic locking (`version`).
4. **Scheduling & Queue Engines**: 15-minute booking slot generator, 5-minute daily log, `0 MIN` default-slot resolution, public holiday exclusions, cross-clinic doctor overlap prevention, daily clinic-local queue numbering, and multi-task (`billingStatus`, `dispensingStatus`, `laboratoryStatus`) completion gating.
5. **Clinical Consultation Engine**: Version-locked finalization (`Version 1`) and mandatory-reason authorized amendments (`Version 2+`) respecting `medicalRecordEditPolicy`.
6. **Shared Inventory & Financial Engines**: Immutable signed stock movement ledger, FEFO expiry-aware batch allocation, Dangerous Drugs (`DD`) register, BigInt integer-cent invoice calculations, idempotency-protected payments/dispensing/refunds, and unified 25-report generation.
