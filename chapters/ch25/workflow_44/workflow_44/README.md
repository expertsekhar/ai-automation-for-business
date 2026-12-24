# Workflow 44: Inventory Monitoring and Replenishment

Companion lab for AI Automation for Business, Chapter 25, by Satya Sekhar Das Mandal.

## What this lab does
Eight SKU/warehouse rows. 3 replenishment drafts (SKU-01: 15 EA; SKU-06: 10 EA; SKU-08: 10 EA), 1 expedite review, 1 order-cap review, 1 unresolved due/overdue receipt review, 2 no action. SKU-03 has 36 EA of horizon coverage versus its 24 EA reorder point, but closes day 2 at -2 EA.

**Scope:** All records, roles, tokens of authority, policy and integration data are fictional and supplied by the fixture. The workflow is inactive and contains only a Manual Trigger and four Code nodes (including the fixture). No network calls, external secrets, persistent deduplication, actual approvals, AI API, ERP/WMS/TMS integration, supplier purchase orders, inventory adjustments, communication, customer tickets or delivery promise updates. Review flags are not authorization. No real demand forecasting or ETA prediction model is evaluated.

## Reproduce locally
Requires Node.js (verified on 24.24.0); no npm install, cloud account or fees.
```sh
node test_workflow.js
```
The tests execute the exact serialized JavaScript from the workflow JSON using a minimal one-item n8n input adapter. Expected: 57 tests pass and the baseline report prints. See verification.log for the recorded original run. It is not an n8n runtime/integration test.

## Files
- W44_Inventory_Monitoring_and_Replenishment.json: inactive n8n workflow export
- fixture.json: synthetic input
- common.js, authorize.js, evaluate.js, render.js: readable Code node sources
- rebuild.py: updates the workflow from the above files (Python 3, standard library)
- test_workflow.js: mutation tests plus baseline
- verification.log: local verification output

## Optional n8n import
Use an isolated non-production instance. Import the JSON, check each Code node and the single test item, leave inactive, then optionally execute manually. Verify result and version compatibility on your installation. No connector or live system should be added until authenticated scopes, fresh reads, trusted lineage, current policy, human review, persistent deduplication and separate action permissions are implemented and tested.

## Experiment
Change SKU-03 receipt due date from 2027-02-23 to 2027-02-22, rebuild, and rerun. The unchanged baseline assertion now fails; inspect the new output and adapt a separate scenario test.
The included tests assume the original fixture; preserve an unmodified copy.
```sh
python rebuild.py
node test_workflow.js
```
