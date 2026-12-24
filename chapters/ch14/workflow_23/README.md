# Workflow 23 — Automated social media content creation and scheduling
Companion to Chapter 14, by Satya Sekhar Das Mandal.

## Offline lab
Node.js (tested 24.24.0), optional Python 3 to rebuild. No network or keys.
```sh
node test_workflow.js
```
36 local scenarios passed. The harness executes the exact exported Code node strings using mock single-item input. Import W23_Social_Content_Calendar.json inactive into an isolated n8n installation and inspect the nodes before a manual synthetic run. The actual n8n runtime was not used.

## Flow
Manual Trigger → Seed Synthetic Fixture → Validate Campaign → Render Social Draft → Simulate Calendar Draft.

The fictional Northstar brand uses generic channels SOCIAL_A and SOCIAL_B. They are not actual social platforms; the 220/160-character limits are illustrative brand policy. An approved campaign, brand and verified fact yield a controlled caption. The candidate is a mock structured model output with only template/fact_id; no LLM runs. The planned slot is strictly after as_of and up to 30 days later (UTC). Fact expiry date is exclusive and must exceed slot date. The workflow produces a REVIEW_REQUIRED calendar record; it does not approve, schedule a live job, access social accounts or publish. A matching tenant/brand/channel/slot held by another post is blocked. Prior revisions remain in the simulated calendar, conservatively reserving their slots; retiring/rescheduling approved items needs a real calendar service. Exact replay is unchanged; changes require sequential revision. State is returned in memory and must be supplied for replay.

Change fixture.json or source; rebuild and inspect:
```sh
python rebuild.py
node test_workflow.js
```
Tests assume original baseline. The mutation cases demonstrate scope, allowed channels, slot boundaries, content length and collision. Production requires trusted identity, durable uniqueness, editorial authorization tied to the exact draft, independently checked facts/rights, timezone/slot management, platform API policy, publish-time rechecks, an outbox, and delivery reconciliation. Do not connect any live accounts in this lab.
