# CN Solutions v2.0.0 — Cybersecurity, Integrity & Disaster Recovery

- **Data Classification & Envelope Encryption**: L0–L4 classification; L3 identifiers and L4 psychiatric drafts/records are protected with AES-256-GCM envelope encryption (`EnvelopeKeyManager`) supporting online KEK rotation while preserving decryption of historical versions.
- **Privacy-by-Design**: Queue, search, and billing APIs project minimal view models and strip clinical narratives; `StructuredSecurityLogger` enforces a strict field allowlist; clinical drafts are never persisted in browser `localStorage`.
- **Tamper-Evident Audit & 15 Invariants**: Chronological SHA-256 hash-chained `AuditEvent` records sealed into HMAC-signed `AuditBatchManifest` archives and continuously verified alongside `INT-001` through `INT-015`.
- **3-2-1-1-0 Backup & Automated Recovery Drills**: Continuous PostgreSQL WAL archiving (`pitr-wal-backup.sh`) paired with `infrastructure/recovery/validate-recovery.mjs` verifying RPO <= 5 minutes and RTO <= 60 minutes across all 12 recovery steps.
