# Workflow 08 — Automated document-processing pipeline with validation

A fully synthetic, inactive n8n workflow. It begins with **already-extracted data**; there is no file upload, OCR, LLM, OCR confidence calibration, vendor verification or ERP posting. The confidence score is an invented input, not evidence of correctness. It previews invoices for human review.

## Run the portable tests (Node.js 20+)

```sh
node test_workflow.js
```

No dependencies, API key, paid service or network is required. The harness executes the embedded Code nodes with mock `$input.all()`, checks node connectivity and compares the seed with fixture.json. It does not start n8n. If you edit the JavaScript or fixture, run `python3 rebuild.py` then rerun the tests.

## Run in your isolated n8n sandbox

1. Import W08_Automated_Document_Processing.json as a new workflow. Keep unpublished/inactive. Review the Code nodes.
2. Manually execute, inspect Seed Documents (8 input rows), Group Document Identities (6 IDs), Validate in Batches and Summarize Review.
3. Check two batches of three identities and the output below. The workflow contains only a manual trigger and four Code nodes. Its internal loop is plain JavaScript, not a native Loop Over Items node.
4. Modify only Seed Documents with synthetic data, rerun and inspect. Do not attach a posting node.

| ID | Expected |
|---|---|
| D-001 | READY_FOR_REVIEW; exact repeated input collapsed |
| D-002 | REVIEW; invalid_vendor |
| D-003 | REVIEW; total_mismatch |
| D-004 | REVIEW; document_identity_conflict |
| D-005 | REVIEW; confidence_review |
| D-006 | READY_FOR_REVIEW |

Summary: 8 source rows, 1 exact duplicate row, 6 unique document IDs, 2 ready, 4 review, 2 batches. posting_permitted=false always.

All amounts integer INR minor units. Positive total with nonnegative net and tax; net+tax must equal total. Lab vendor and invoice IDs use restricted fixture formats. Null and missing fields normalize to null; only allowlisted scalar fields participate in exact duplicate matching. Every possible valid business key from conflicting groups is reserved during collision checking. The example uses an in-memory whole-batch identity index to prevent cross-chunk conflicts, not a production durable uniqueness constraint.

## Extend safely

- Change batch_size to 1 or 6 and confirm identical decisions.
- Change D-006's vendor/invoice to D-001's and verify both are reviewed.
- Increase confidence on D-005 then inspect it; a confidence threshold does not establish truth.
- Production: scan and isolate files, enforce bytes/page/type limits and parser sandbox, use a trusted vendor master, verify source lineage, tax/business policies and document identity; use a durable transaction-key ledger, approved connector, actual authorization and human review. Never treat extracted text as instruction. Encrypt and retain only required records.

verification.txt records portable test results. No actual n8n instance, OCR engine, external source or ERP was exercised.
