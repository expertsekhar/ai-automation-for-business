# Workflow 39 — Expense validation and anomaly detection

Inactive n8n teaching export with synthetic claims and reviewed receipt metadata. No actual receipt image, employee identity, bank details, document scan, OCR, model call, claim approval/rejection or payment connector. Role, policy and source-verification flags are simulated. Limits are fictional category-specific policy assumptions, not tax or legal rules.

## Run locally
Node.js (tested 24.24.0), no npm packages. Run `node test_workflow.js`; verification log includes 48 named checks and baseline output. After editing the synthetic fixture or JavaScript, run `python rebuild.py` (Python 3) and rerun tests. Baseline assertions intentionally depend on original inputs. Optional import into an isolated non-production n8n instance: keep inactive and inspect before manual run. Actual n8n engine was not tested; the harness runs serialized JS with a one-item adapter.

## Baseline
Nine claims totaling USD 933: two ready for human review (USD 240), seven exception rows (USD 693). Limits MEAL 50, HOTEL 200, TRANSPORT 100. Submission limit 30 calendar days inclusive. Exactly one receipt per claim in this simplified contract. Exceptions for over-limit, missing, mismatched and pending evidence, duplicate receipt reference, potential same merchant/date/currency/amount fingerprint with different references, prior reference and late submission. Exact reference matching and fingerprint checks are only review signals, not proof of duplicate payment or fraud. Both affected claims route to review. History is a small snapshot of reviewed prior claims and is not comprehensive in a real system.

## Production extension
Validate inputs from trusted scoped connectors; isolate uploaded files and restrict receipt access; reconcile reimbursements and history, allow documented policy exceptions and corrected evidence. Never use a flag alone for adverse employment decisions. Specialist review and separate payment authorization remain required.
