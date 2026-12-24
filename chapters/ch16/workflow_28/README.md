# Workflow 28 — Interview scheduling and candidate communication
Companion to Chapter 16, by Satya Sekhar Das Mandal.

## Offline lab
Node.js (tested 24.24.0), optional Python 3 to rebuild. No keys or integrations.
```sh
node test_workflow.js
```
37 local exported-code tests passed. Import inactive W28_Interview_Scheduling_Communication.json into a sandbox n8n instance and inspect before manually executing fictional fixture. Actual n8n runtime not used.

Manual Trigger → Seed Synthetic Fixture → Validate Authorization and Availability → Propose Interview Slot → Simulate Communication Draft.

The human-authorized fictional interview request APP-902 / REQ-902 is independent of W27. Authorization is a trusted synthetic record, not a verified identity service. A 45-minute technical discussion uses candidate-supplied preferred UTC start times for the given duration and a recent synthetic panel availability snapshot. The first preference Jan 20 10:00 UTC overlaps PANEL-A busy time; Jan 21 10:00–10:45 UTC fits and becomes a draft. Candidate opt-in and version, human authorization and app/requisition/round, panel freshness (no more than 2 hours; expiry exclusive), minimum 24-hour notice, maximum 14-day start horizon, ending by authorization expiry are checked. Half-open intervals avoid overlap at touching endpoints. Other simulated drafts can conservatively block a conflicting panel or candidate slot. No available time routes to manual coordination; never affect candidate eligibility. A proposed time is not confirmed. Candidate communication includes a way to request alternatives or accessible arrangements; no recipient address exists. booked=false and sent=false, no calendar/ATS/email API, offer, selection or external write.

Exact draft replay within valid current inputs does not store a new draft. Same revision changed draft holds; sequential revision retains prior records/shadows their slots for other interviews. Compare draft output, not immutable source digest. Production requires real source and authorization validation, accessible candidate communication, timezone display and local calendars, current free/busy rechecks, atomic reservation/expiry/cancellation, versioned approval, authorized delivery, retries/reconciliation and secure records. Never connect live accounts to this example.
After editing fixture or JS, run python rebuild.py then node test_workflow.js. Original test assertions assume baseline.
