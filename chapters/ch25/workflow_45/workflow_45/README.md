# Workflow 45: Shipment Delay Detection and Escalation

Companion lab for AI Automation for Business, Chapter 25, by Satya Sekhar Das Mandal.

## What this lab does
Ten shipments with one row in each of ten dispositions; 7 review drafts including one linked-case update draft. SHP-01 uses the delivery occurrence at 09:00 UTC despite an earlier event recorded later. SHP-02 actually delivered 120 minutes late; SHP-03 forecast 240 minutes late; SHP-04 overdue 60 minutes at evaluation.

**Scope:** All records, roles, tokens of authority, policy and integration data are fictional and supplied by the fixture. The workflow is inactive and contains only a Manual Trigger and four Code nodes (including the fixture). No network calls, external secrets, persistent deduplication, actual approvals, AI API, ERP/WMS/TMS integration, supplier purchase orders, inventory adjustments, communication, customer tickets or delivery promise updates. Review flags are not authorization. No real demand forecasting or ETA prediction model is evaluated.

## Reproduce locally
Requires Node.js (verified on 24.24.0); no npm install, cloud account or fees.
```sh
node test_workflow.js
```
The tests execute the exact serialized JavaScript from the workflow JSON using a minimal one-item n8n input adapter. Expected: 59 tests pass and the baseline report prints. See verification.log for the recorded original run. It is not an n8n runtime/integration test.

## Files
- W45_Shipment_Delay_Detection_and_Escalation.json: inactive n8n workflow export
- fixture.json: synthetic input
- common.js, authorize.js, evaluate.js, render.js: readable Code node sources
- rebuild.py: updates the workflow from the above files (Python 3, standard library)
- test_workflow.js: mutation tests plus baseline
- verification.log: local verification output

## Optional n8n import
Use an isolated non-production instance. Import the JSON, check each Code node and the single test item, leave inactive, then optionally execute manually. Verify result and version compatibility on your installation. No connector or live system should be added until authenticated scopes, fresh reads, trusted lineage, current policy, human review, persistent deduplication and separate action permissions are implemented and tested.

## Experiment
Change SHP-03 carrier ETA to the promise timestamp, rebuild, and rerun. The baseline assertion should fail; add a separate scenario test asserting ON_TRACK.
The included tests assume the original fixture; preserve an unmodified copy.
```sh
python rebuild.py
node test_workflow.js
```
