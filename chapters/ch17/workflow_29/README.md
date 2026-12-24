# Workflow 29 — Automated employee onboarding journey

Companion to Chapter 17 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Run locally
Use Node.js 24 (verified with v24.24.0). From this directory:

    node test_workflow.js

If editing fixtures or JavaScript, regenerate the inactive n8n export using Python 3:

    python rebuild.py
    node test_workflow.js

The harness evaluates the exact Code-node JavaScript embedded in the export for a single synthetic item. It does not run the actual n8n engine. Import the JSON into a nonproduction n8n instance, inspect the Manual Trigger and four Code nodes before any manual test. The file is inactive and has no credentials, live triggers or external service nodes.

## Scenario
Fictional employee EMP-301 has a human-approved start on 2027-02-01, a verified document-status reference, and a published v3 template. The lab stages five profile, IT-request, welcome, induction and check-in tasks, with owners, offset dates and dependencies. It produces a minimal profile draft and five review-required tasks, not a real profile or account. The approved envelope, evidence status, and template are simulated trusted inputs, not identity verification.

| Stage | File |
|---|---|
| Synthetic Fixture | fixture.json |
| Validate Authority | validate.js |
| Plan Task Graph | plan.js |
| Commit Simulated Draft | commit.js |

common.js is incorporated into each logic node. verification.log records the actual 40 passing scenarios and baseline output. A replay retains state without inserting a second record. Changed content at the same revision is held, and an authorized sequential revision preserves earlier drafts. The state is supplied as input and returned in memory; it is neither durable nor concurrency-safe.

## Exercises
Change the start date in both request and approval, then examine due dates. Add an invalid dependency or revoke the approval; expect HOLD. From the test harness, pass the returned state back as input; compare exact replay and sequential revisions. The dates use UTC calendar days, not a holidays/business-days calendar.

## Deployment boundary
Never upload real IDs, forms, bank details or medical data into this sample. Replace synthetic authority with authenticated scoped server-side records, verified document status, and protected versioned templates. Add durable transactional state and uniqueness, date/calendar policy, least-privilege service identities, approval rechecks, task-dispatch outbox, per-action authorization, least-data task payloads, log controls and human correction. No HRIS write, IT provisioning, LMS assignment or communication is performed here. Never treat a missing document as an automatic employment decision. Seek appropriate HR/privacy expertise before deployment.
