# Workflow 33 — Intelligent three-way matching of purchase orders, goods receipts and invoices

Companion to Chapter 19 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Run
Node.js 24 (verified 24.24.0), no dependencies:

    node test_workflow.js

After editing fixture or source, run `python rebuild.py` and repeat tests. The serialized n8n Code-node sources are exercised by a local single-item harness; actual n8n execution is untested. The JSON export is inactive and has no external service nodes or credentials.

## Worked case
An independent fictional review record REV-0042 marks invoice INV-2027-0042 HUMAN_REVIEWED, with two USD line items. This is a trusted fixture, not an automatic approval from Workflow 32.
The consistent snapshot SNAP-100 v13 (as of 08:55 UTC) carries approved open PO-2027-0100 v3, accepted/rejected receipts, prior invoiced quantities and existing invoice keys. All scope checks use ACME/US01 and an authorized reviewer. The baseline:
| PO line | Ordered | Accepted | Prior invoiced | Remaining eligible | Invoice qty | Price |
|---|---:|---:|---:|---:|---:|---:|
| 10 | 12 | 10 | 2 | 8 | 8 | 25.00 USD |
| 20 | 5 | 3 | 1 | 2 | 2 | 40.00 USD |

Only accepted receipt quantities count. Both lines match exact unit prices and compatible identity/UOM; every result is review-only. Equality of invoice quantity to all ordered quantity is not required: partial billing is supported. Prior consumption is an aggregate assumed correct in the single consistent snapshot, not a receipt-level allocation or reservation. Tax must be stated zero and no credits, returns, discounts, FX, services, freight, partial receipt allocation or tolerance rules are supported. Exact prices and positive EA integer quantities only; tax is out of scope. Mismatches are MATCH_EXCEPTION, unsafe/malformed scope or inconsistent snapshot is HOLD. The snapshot must be no more than 10 minutes old, not future. The report is not an approval, invoice posting or funds release.

- authorize.js checks reviewer, reviewed invoice, totals, scoped snapshot, duplicates, PO and receipt identities.
- match.js sums accepted receipts, rejects inconsistent consumption, computes available qty = min(ordered - prior, accepted - prior), checks line identity, price and quantity.
- render.js returns versioned review report; no reservation, posting or payment.
- verification.log records 48 passing local tests and baseline.

## Exercises
Remove GR-002 line 10, then inspect RECEIPT_QUANTITY_EXCEEDED. Increase prior consumption by one or change unit price by one cent, and compare exceptions. Run the exact mutations in test_workflow.js. For changed invoice quantities or price, recompute line and header totals so the test reaches matching rather than arithmetic validation.

## Production boundary
Retrieve consistent authorized data from ERP rather than trusting caller-provided claims. Use document/receipt allocation granularity, versioned matching policy and approved tolerances, currency/UOM rules, cancellation/return/credit handling, legal tax and accounting review, durable uniqueness and transactionally recheck/allocate quantities before authorized ERP posting. Concurrent runs can both read the same availability; this lab reserves nothing. Keep vendor-master changes, approval, posting and payment separate; reconcile retries and uncertain outcomes. Never treat a match as permission to pay.
