# Workflow 38 — Automated management financial reporting

Inactive n8n teaching export. Input is an already closed, reconciled single-entity, single-month synthetic management P&L snapshot, not a statutory statement or full general ledger. Normalized nonnegative USD cents are used: revenue and expense magnitudes are separate categories. Negative reversals, balance sheet, consolidation, GAAP/IFRS, tax, exchange rates, and allocations require separate reviewed rules. The close status, role, approved policy, budget and control totals are modeled metadata, not a live authorization or reconciliation attestation.

## Run locally
Requires Node.js (tested 24.24.0); no npm packages.
1. Run `node test_workflow.js` and read `verification.log`.
2. Edit `fixture.json` or node source JS; run `python rebuild.py` (Python 3) and then `node test_workflow.js`. Changed fixture values can intentionally fail baseline assertions.
3. Optional: import inactive JSON into an isolated non-production n8n instance, inspect and manually run. Actual n8n engine execution was not tested.

51 tests exercise the exact serialized Code-node JS with a minimal one-item adapter. Source and policy scope, period, unique source refs, coverage of all budget categories, independent modeled control counts and amount totals, and canonical model observations are checked.

## Baseline
Actual revenue USD 120,000, actual expense 106,000, illustrative result 14,000. Budget revenue 110,000, budget expense 97,000, result 13,000. Actual minus budget is +1,000 for the result. Individual category directions reflect the revenue/expense distinction. The zero travel budget has null percent variance; it is flagged even though below the USD 2,000 material threshold. Four observations must match deterministic evidence exactly. The mock model is an input fixture, not an API call; no causal claims or commentary are generated. Result is a draft and no journal, publication or financial action occurs.
