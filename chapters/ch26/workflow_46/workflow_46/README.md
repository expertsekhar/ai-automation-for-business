# Workflow 46: AI-assisted IT Incident Triage and Resolution Recommendation

Companion lab for AI Automation for Business, Chapter 26, by Satya Sekhar Das Mandal.

## What this lab does
Ten tickets: six routine triage drafts, one security review, one data review, one resolved record and one service request route. Seven prioritized records; two breached without acknowledgement, one acknowledged late, three pending within target, one acknowledged within target. Three exact mock runbook proposals accepted.

**Scope:** Records, roles, assignments, approval evidence, policy and integrations are fictional, provided by the fixture. The workflow is inactive and contains only a Manual Trigger and four Code nodes (including the fixture). No network call, actual external identity verification, persistent deduplication, model API, incident/case mutation, command execution, escalation, approval dispatch, purchase authorization or provisioning. Review flags and simulated approval evidence do not grant execution permission.

## Reproduce locally
Requires Node.js (verified on 24.24.0); no npm install, cloud account or fees.
```sh
node test_workflow.js
```
Tests execute the exact serialized Code-node JavaScript from the workflow JSON using a minimal one-item input adapter. Expected: 64 tests pass; baseline report prints. See verification.log for the recorded original run. It is **not** an n8n runtime/integration test.

## Files
- W46_IT_Incident_Triage_and_Resolution_Recommendation.json: inactive n8n workflow export
- fixture.json: synthetic input
- common.js, authorize.js, evaluate.js, render.js: readable Code node sources
- rebuild.py: updates workflow JSON from sources (Python 3, standard library)
- test_workflow.js: baseline and mutation tests
- verification.log: original local checks and baseline

## Optional n8n import
Use an isolated non-production instance. Import the JSON, inspect each Code node and the one-item fixture, leave inactive and optionally execute it manually. Verify your runtime compatibility. Do not connect a live action until authentication, trusted source lineage, current policy, appropriate review, durable state and action permissions have been implemented and tested.

## Experiment
Change INC-01 opened_at to 2027-02-21T11:45:00Z. At the evaluation instant it is exactly at the 15-minute target, so the unacknowledged state is PENDING_WITHIN_TARGET. Add a separate mutation test.
The included tests expect the untouched baseline. Changing the baseline fixture will cause corresponding baseline assertions to fail; preserve an unmodified copy and design separate mutation tests.
```sh
python rebuild.py
node test_workflow.js
```
