# Workflow 22 — Automated quotation and proposal preparation

Companion to Chapter 13, by Satya Sekhar Das Mandal.

## Run offline
Requires Node.js (tested 24.24.0), optionally Python 3 to rebuild. No credentials, dependencies or network.

```sh
node test_workflow.js
```

38 local scenarios passed; the harness runs the exact exported Code node strings with a simulated single-item input. Import W22_Quotation_Proposal_Preparation.json inactive into an isolated n8n instance, inspect, and manually execute only the synthetic fixture. n8n itself has not been run or qualified.

## Flow
Manual Trigger → Seed Synthetic Fixture → Validate Request → Calculate Catalog Pricing → Prepare Proposal Draft → Simulate Quote Revision.

The fictional proposal OP-302 requests 3 annual plans at USD 1,200 and 1 onboarding at USD 300. Prices and currency come from a trusted, tenant-specific CAT-7 catalog, not the request or an LLM. USD amounts are integer cents. Discount 500 bps (5%): USD 195.00; net 3,705.00; illustrative tax 800 bps (8%): USD 296.40; total 4,001.40. Calculation rounds half up once at each discount and tax stage. This tax value and method are fictional teaching policy, not a real jurisdictional tax determination. The effective expiry is exclusive, the earlier of 7 days after as_of or catalog expiry. Above 5% through 15% discount requires manager review, above 15% holds. Every draft requires review; none is issued. No approval, signature, payment, customer delivery or tax API is implemented. The proposal narrative is generated deterministically from catalog data, not a live model.

The key tenant:quote_id:revision prevents repeat records in the supplied in-memory state. Changed content on the same revision holds; new revisions must be sequential and stay scoped to the same opportunity. Exact replay with unchanged fixture creates no new record. The existing draft is never overwritten. Date or catalog changes need revision/review, not automatic release.

Edit fixture.json or the JavaScript sources then run:
```sh
python rebuild.py
node test_workflow.js
```
Update tests appropriately for intentional fixture changes.

Production requires authenticated CRM and pricing sources, durable transactions, authoritative tax, currency and contract rules, a separate approval/issuance service, price validity checks at release, and reconciliation. All records are fictional. No external writes are permitted by the lab. In-memory validation and positive tests are not production security certification.
