# Workflow 21 — Personalized sales follow-up automation

Companion to Chapter 13, by Satya Sekhar Das Mandal.

## Run offline
Requires Node.js (tested 24.24.0) and optionally Python 3. No dependencies, API keys or network.

```sh
node test_workflow.js
python forecast_demo.py
```

The harness runs the exact exported n8n Code node strings with a simulated single-item input. 37 workflow scenarios passed; 3 separate forecast assertions passed. In an isolated n8n installation, import W21_Personalized_Sales_Followup.json as an inactive workflow and inspect the nodes. Manually execute the synthetic fixture only. n8n itself has not been run or qualified.

## Flow
Manual Trigger → Seed Synthetic Fixture → Validate Opportunity → Check Permission and Timing → Render Approved Draft → Simulate Draft Record.

The fictional opportunity OP-301 is due 2027-01-15. The owner is active and permission is scoped to SALES_FOLLOWUP. A verified demo date and approved template identifier create a REVIEW_REQUIRED draft. The candidate is a mock structured model output, not a real model. Untrusted body text and unsupported templates are rejected. A due date in the future, three-day cooldown, stale records, suppressed contact, expired permission, or sequence beyond 2 blocks drafting or routes to review. Permission expiry is exclusive. Draft key is tenant:opportunity:sequence; exact matching replay makes no second record; changed content/version holds for human review. Recheck permission before any future sending.

Modify fixture.json or JavaScript sources, then run:
```sh
python rebuild.py
node test_workflow.js
```
Tests assume the original baseline; adjust expected values if deliberately changing fixtures.

State is returned in memory; to simulate replay, provide returned state to a new run, as tests do. No live CRM, calendar, model, notification or email. No actual approval or delivery. This is a teaching workflow, not production-ready; durable unique keys, atomic updates, trusted IAM, validated upstream data, time-zone/business-calendar handling, safe model access, audit retention and approval/dispatch services are prerequisites. Do not insert real contacts into this fixture.

Optional forecast_demo.py uses fictional USD values and illustrative stage weights for Q1 2027; it is independent of the follow-up workflow and is not a calibrated prediction.
