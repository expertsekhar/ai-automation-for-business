# Workflow 34 — Automated accounts receivable reminders

Companion to Chapter 20 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Run locally
Node.js 24 (verified v24.24.0) without dependencies:

    node test_workflow.js

After editing source or fixture, run `python rebuild.py` and repeat tests. The inactive n8n graph has Manual Trigger, Synthetic Fixture, and three Code nodes. The harness executes the exact serialized JavaScript for a simulated single-item input. Actual n8n, ERP, CRM and delivery runtime are untested. No credentials, sending, or live collection actions.

## Baseline
Fictional B2B receivables: ACME/US01, USD, 18 January 2027. The trusted reviewer, approved policy and consistent 08:55 UTC snapshot are simulated. Eleven invoices have original, allocated payment and allocated credit amounts, due dates and states. Customer records hold verified-contact references (not actual contact details), permission and last contact date.

- Open amount = original - posted allocations - posted credits; all integer cents. Total USD 5,200.00. Age by calendar days after due date: current (including due today) 500; 1–30 1,450; 31–60 1,750; 61–90 600; 91+ 900 USD.
- Invoice settled, customer dispute or active promise, paused contact, fewer than 3 days past due, 61+ days internal-only, last contact fewer than 7 days ago: exclude from reminder drafting. Any open disputed invoice or active promise pauses reminders for the whole customer in this fictional policy. The 3-day and 7-day boundaries are inclusive for eligibility. These are sample settings, not regulatory rules or a universal collections policy.
- Remaining eligible invoice lines are grouped per customer and sorted by oldest eligible invoice, then total amount, then ID. C010 (USD 700) and C001 (USD 1,050) get two review-required drafts; no sends. Drafts list only eligible invoice references, due dates, open amounts and a polite reconciliation invitation. Contact IDs must be resolved independently by a trusted delivery service. No payment links, fees, threats, attempts to contact a person, or actual payment instructions.

## Files
- authorize.js: reviewer/scope, policy, 10-minute snapshot freshness, customer and invoice consistency checks.
- plan.js: aging, customer-wide pause, invoice eligibility and grouping.
- render.js: canonical reminder draft, review identity and no-action flags.
- verification.log: 53 passing local scenarios, plus baseline report.

## Production boundary
Use authorized business receivable data and reviewed contact/channel permissions; confirm applicable collections, privacy and communication policies. Reconcile payments/credits and disputes from authoritative systems immediately before delivery. Apply durable customer/channel frequency caps, deduplication and state transitions, versioned approvals, suppression, delivery reconciliation, time-zone/calendar rules and approved templates. Snapshot-derived review keys identify draft observations, not an atomic send or durable idempotency guarantee. No employee or individual credit scoring, personal profiling, collection enforcement, or automatic communication is implemented.
