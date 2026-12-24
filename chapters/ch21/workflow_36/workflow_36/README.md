# Workflow 36 — Automated RFQ processing and quotation comparison

This inactive n8n teaching workflow uses synthetic, already normalized quote evidence. No credentials, live RFQ, external service, model API or PO connector is included. The scope and verification flags are fixture assumptions, not security controls connected to a real identity or document service.

## Local verification
Requires Node.js (tested Node 24.24.0). No npm packages.
1. Run `node test_workflow.js` in this directory.
2. Read the baseline output and named checks in `verification.log`.
3. To change the inputs or node code, edit `fixture.json` or the JS sources, run `python rebuild.py` (Python 3), and run the tests again. Baseline assertions intentionally fail when the baseline changes.
4. Optional: import the JSON into an isolated, non-production n8n instance, leave inactive and inspect/manual-run the five nodes. Actual n8n engine import and execution were not tested.

The harness executes the actual serialized JavaScript code with a minimal one-item input adapter. It checks the inactive graph and 47 cases. Five suppliers are invited and submit one resolved quote each. All prices are USD cents, same delivery basis and tax exclusion. A: 410000 + 15000 = 425000; B: 406000 + 25000 = 431000. C is cheaper but exceeds lead time, D expired, E late. Ties share rank; no winner selected. Source mismatch, scope mismatch, wrong terms or unverified evidence prevents comparable cost. Missing/ambiguous revisions require authorized review; malformed inputs hold the whole batch. No award, PO, message, live source verification or external write.

## Production extension
Use authoritative RFQ and sealed quote intake, approved criteria and quote revisions, trusted role checks, file scanning, independent source verification and immutable evidence. Normalize tax, currency and delivery terms with reviewed rules. Keep approval and PO creation in a distinct transaction boundary. Never treat a cost ranking as a sourcing award.
