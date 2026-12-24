# Workflow 47: Cross-departmental Enterprise Approval Orchestration

Companion lab for AI Automation for Business, Chapter 26, by Satya Sekhar Das Mandal.

## What this lab does
Ten SaaS onboarding requests: two ready for final review, three pending, one expired, one rejected and three data-review rows. The modeled route has department owner, then security and conditional privacy, then procurement and conditional finance. No decision is recorded by the workflow. This is a bridge lab for Chapter 27.

**Scope:** Records, roles, assignments, approval evidence, policy and integrations are fictional, provided by the fixture. The workflow is inactive and contains only a Manual Trigger and four Code nodes (including the fixture). No network call, actual external identity verification, persistent deduplication, model API, incident/case mutation, command execution, escalation, approval dispatch, purchase authorization or provisioning. Review flags and simulated approval evidence do not grant execution permission.

## Reproduce locally
Requires Node.js (verified on 24.24.0); no npm install, cloud account or fees.
```sh
node test_workflow.js
```
Tests execute the exact serialized Code-node JavaScript from the workflow JSON using a minimal one-item input adapter. Expected: 68 tests pass; baseline report prints. See verification.log for the recorded original run. It is **not** an n8n runtime/integration test.

## Files
- W47_Cross_Department_Enterprise_Approval_Orchestration.json: inactive n8n workflow export
- fixture.json: synthetic input
- common.js, authorize.js, evaluate.js, render.js: readable Code node sources
- rebuild.py: updates workflow JSON from sources (Python 3, standard library)
- test_workflow.js: baseline and mutation tests
- verification.log: original local checks and baseline

## Optional n8n import
Use an isolated non-production instance. Import the JSON, inspect each Code node and the one-item fixture, leave inactive and optionally execute it manually. Verify your runtime compatibility. Do not connect a live action until authentication, trusted source lineage, current policy, appropriate review, durable state and action permissions have been implemented and tested.

## Experiment
Add an authenticated-looking but fictional privacy vote for REQ-02 to a copy of the fixture. Use the assigned actor, matching request/policy versions, a distinct evidence reference and a valid timestamp after stage 1. Inspect the next pending stage (procurement and finance).
The included tests expect the untouched baseline. Changing the baseline fixture will cause corresponding baseline assertions to fail; preserve an unmodified copy and design separate mutation tests.
```sh
python rebuild.py
node test_workflow.js
```
