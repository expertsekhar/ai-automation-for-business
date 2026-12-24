# W03 — Resilient purchase request draft (offline)

Companion lab for **AI Automation for Business**, Chapter 3, by Satya Sekhar Das Mandal.

## Run

1. Unzip this bundle. In an isolated n8n test instance, import W03_Resilient_Purchase_Request_Draft.json from the workflow JSON import menu. Keep it inactive/unpublished. Inspect all six nodes; there are no network connectors or credentials.
2. Execute manually; inspect the final summary. For reconstruction, use one Manual Trigger and five JavaScript Code nodes (Run Once for All Items), copying the complete jsCode from the JSON. The builder embeds fixture data/scenarios, so the source fragments alone do not make complete nodes.
3. Portable execution: from this folder, run `node test_workflow.js` (Node.js built-ins only). This harness tests the actual embedded JavaScript with an emulated input object, not the n8n engine. Rebuild after edits with `python build_workflow.py` (standard library only), then retest.
4. Expected: 15 input rows, 4 DRAFT_REVIEW, 10 REVIEW, 1 DUPLICATE. Eight rows use mock, three template, four none. 15 simulated provider attempts; zero external calls or writes. All drafts require source verification by a human; no purchase order is created.

## What the lab demonstrates

- Prepare: validate event IDs/text, detect exact replay in the batch, and prevent any candidate when an event ID has conflicting or invalid repeated payloads. No persistent deduplication.
- Adapter: injected synthetic provider response scripts keyed by event ID, not controlled by input text. Mock outcomes are **not** AI inference and need not agree with the source. At most two simulated attempts, only on transient failures. No real timeout/backoff is needed in the simulator. After exhausted transient failures only, parse a strict template with a deterministic regex. Authorization failures, refusals and unavailable scenarios do not fall back. Never interpret this as permission to bypass a provider refusal.
- Independent contract: five expected keys only; known SKU allowlist, two currencies with two minor decimal places, positive integer quantity (1–1000), integer price in minor units (1–10,000,000), total no more than 50,000,000 minor units. These are fictitious lab limits; no currency conversion, tax, duties or purchase authority. A valid shape does not prove source correctness.
- Audit: output row number, event ID, provider path, attempt count, contract and reason. Accepted draft fields are visible for review; raw text and rejected candidate objects are omitted from final output. n8n execution history can still contain intermediates; configure retention and access for production. The final stage is an in-memory report, not durable audit storage.

## Extend safely

Test changes on synthetic documents. Add an adapter for an approved model only after configuring credentials, data handling/retention, timeout/backoff budgets, schema and refusal handling, and representative extraction evaluation. Preserve the policy gate, human source comparison, durable idempotency and monitored release. The code intentionally has no HTTP, MCP, AI API, catalogue, ERP or approval integration. Provider scenarios simulate those interface behaviors for reproducible tests. Do not use fixture output for real purchases.
