# Workflow 32 — Automated invoice extraction and validation

Companion to Chapter 19 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Run
Node.js 24 (verified 24.24.0), no additional JS dependency:

    node test_workflow.js

After modifications:

    python rebuild.py
    node test_workflow.js

The inactive n8n export contains Manual Trigger, Synthetic Fixture and three logic Code nodes. The local harness executes the exact serialized JavaScript with a simulated single input item. Actual n8n engine, ERP and model provider were not exercised. No live credentials, live triggers, posting or payment calls.

## Text-layer PDF exercise
The original fictional `synthetic_invoice.pdf` is included. With Python 3 and pypdf (verified 6.21.4):

    python extract_pdf.py

The exercise checks all ten extracted lines against the authorized fixture, including line numbers 6 and 7. To recreate the original synthetic PDF use `python make_invoice.py` with ReportLab (verified 4.4.10). No OCR engine is used; scanned PDFs, diverse layouts and genuine invoice recognition remain untested.

## Contract
ACME/US01, AP_REVIEWER, approved fictional document DOC-0042 v1. Its controlled source lines encode two invoice lines, USD 200.00 and USD 80.00, subtotal and total USD 280.00, stated tax USD 0.00. Positive integer quantities, USD two-decimal fixed grammar, EA units, distinct PO line identifiers, and bounded minor-unit integer amounts. Tax is checked only arithmetically; this is not tax determination. The document status and sources are assumed authorized fixtures, not actual authentication or provenance proof. A simulated model proposes exactly the parsed invoice; extra/changed/missing fields or mismatched source references are rejected. The deterministic parser operates only on this fixed text format.
- authorize.js: session, scope, source status, duplicate-index freshness (at most 10 minutes).
- extract.js: fixed grammar, source-linked line numbers, exact integer arithmetic.
- render.js: current scoped active supplier/currency, exact duplicate check and canonical mock equality.
- verification.log: 49 passing local cases and baseline draft.
- extraction_verification.log: exact source-text exercise result.

Try a changed line total, a changed candidate, a duplicate invoice key, a missing supplier, or a stale snapshot. Success returns INVOICE_REVIEW_DRAFT and human review required; holds return no draft. No live index update or reservation. The duplicate keys use exact uppercase synthetic IDs scoped to the tenant and legal entity. Real deduplication needs approved vendor document identity/normalization and durable uniqueness under concurrency; similar-document detection is separate human review.

## Production safeguards
Separate secure intake, malware scanning, OCR, source coordinates and version/digest, authorization-gated supplier and PO retrieval, human verification of low-confidence fields, accounting/tax policy, transactional idempotency, and immutable audit evidence. Do not accept invoice-supplied bank account changes; route independent supplier-master verification. Validate a live model output and test real extraction types. No payment determination, tax advice, posting, or approval is performed.
