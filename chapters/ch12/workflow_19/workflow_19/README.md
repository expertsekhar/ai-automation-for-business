# Workflow 19 — Automated lead capture, enrichment and CRM entry

A deterministic offline rehearsal of authorized inbound capture. The workflow processes one synthetic event in Code nodes and returns a simulated CRM snapshot. No internet enrichment, real CRM, actual outreach, or customer data.

## Run
Extract the ZIP. With Node.js 18+ run `node test_workflow.js`. Edit fixture.json or JS, run `python3 rebuild.py`, rerun tests. Import W19_Lead_Capture_Enrichment_CRM.json as a new inactive workflow in an isolated n8n sandbox, inspect and execute manually. The local harness runs the exact exported Code-node source using a simulated single-item input. Actual n8n import/runtime not tested. Do not attach a CRM write or email node.

## Baseline
- ACME receives event E-100 (DEMO_FORM, SALES_INQUIRY), as of 15 Jan 2027. alex@northstar.example.test is a fictional reserved .test address.
- Normalize whitespace and case under the fixture convention, match email/domain, require event age 0–30 days, approved source and trusted permission record P-100 with matching scope and current expiry. Suppression blocks earlier than replay. Permission records and trusted config are fixture inputs selected by a trusted host, not independently authenticated.
- Match only tenant-scoped approved company directory with age 0–90 days. D-100 verifies SOFTWARE, MID, EAST. Missing/stale data enters REVIEW_REQUIRED; ambiguous matches hold.
- Create simulated L-E-100, preserve an existing owner on update, and return event ledger with fingerprint (canonical normalized JSON, not cryptographic integrity). Foreign-tenant same email remains unchanged. Repeated event with unchanged payload returns prior contact without a new simulated write; changed payload under same event ID holds. Simulated upsert cannot establish real authorization or concurrency.
- The state is returned in memory, not durable across runs. To rehearse replay, pass the returned state into the next fixture run. No network or DB writes, outreach_permitted=false, external_write_permitted=false, notification=null. The fixture convention lowercases both email parts; real deployments should verify address equivalence before deduplication.

## 36 checks
Run test_workflow.js for the actual exported Code-body tests: source/permission bounds, suppression, tenant isolation, domain validation, enrichment quality, state collision, repeated event and existing owner. Try setting permission status to DENIED, or directory status to DRAFT. The tests are synthetic, not CRM, n8n, privacy/legal, or integration assurance.

## Production qualification
Authenticate ingress and reject forged source IDs; independently resolve tenant, purpose and permissions. Adopt retention, correction, revocation and suppression controls; consult applicable requirements before collecting or contacting. Use separately protected reference data, a durable unique event key with transactional deduplication and authorized CRM adapter. Preserve protected owner and preference fields; define explicit merge rules, freshness and review queue. Do not automatically send messages. The lab deliberately allows staging of a contact lacking enrichment with a REVIEW_REQUIRED flag, not qualification.
