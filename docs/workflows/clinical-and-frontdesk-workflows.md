# End-to-End Clinical & Front-Desk Workflows

1. **Patient Arrival & Check-In**: Receptionist searches patient via `預約資料 (A) → 等候中 (1)` or checks in a scheduled appointment from `今天預約 (2)`. A clinic-local daily queue number (`001`, `002`, ...) is allocated atomically.
2. **Clinical Encounter**: Authorized doctor opens `診症 (C)`, documents clinical findings, codes HKCTT diagnoses, prescribes medications, and clicks **Finalize & Lock Record**. Version 1 is locked, prescriptions and draft bills are generated, and the queue entry moves to `POST_CONSULTATION` with pending tasks.
3. **Dispensing & Billing**: Pharmacist dispenses prescribed medication using FEFO batch deduction (updating Dangerous Drugs register automatically when `DD` is flagged). Receptionist/Accountant collects payment (Cash, POS Card, Alipay, or Insurance AR) and marks tasks completed.
4. **Queue Completion**: Once `billingStatus`, `dispensingStatus`, and `laboratoryStatus` are all `COMPLETED` or `NOT_REQUIRED`, front desk completes the queue entry (`完成 I`).
