# Workflow 16 — Multi-agent business proposal generation

Offline, deterministic role simulation using synthetic service catalog and price schedule. The technical and commercial role stages form a draft validated against the same trusted teaching input. No model, external data, credentials, sales system, or message sending. This is not a real multi-LLM agent system.

## Run
1. Extract the ZIP in a fresh directory. Run `node test_workflow.js` with Node.js 18+.
2. The harness executes the Code node bodies embedded in the JSON, simulating the single-item n8n input. 33 scenarios verify scope, quantity, totals, budget caps and tampered draft results.
3. Edit fixture or JS if desired, run `python3 rebuild.py` and rerun tests.

## n8n
Import `W16_Multi_Agent_Business_Proposal.json` as a new inactive workflow into an isolated sandbox. Inspect nodes and manually execute. Manual Trigger and Code nodes only; no credentials. Actual n8n runtime/import is not tested. Do not connect a CRM update or outbound delivery node.

## Baseline
- Requested DISC x1 (5 days, INR 40,000) and AUTO x2 (10 days and INR 60,000 per unit).
- Technical specialist returns exact service catalog descriptions, quantity, serial effort/duration proxy and citations. 25 days assumes sequential delivery; not a commitment.
- Commercial specialist uses integer minor units (paise), validates matching approved currency and prices, and computes subtotal INR 160,000, excluding applicable taxes/travel.
- Independent Review recomputes component values and totals against request, catalog and pricing; caps 30 days and INR 200,000. Duplicate matching approved reference records cause HOLD, not arbitrary selection.
- Simulated budget units: 3 + 2 + 1 = 6. Ready status only permits human review; send_permitted=false always. Values are fictional.

## Try
- Set max_delivery_days=24: delivery_cap_exceeded.
- Set max_total_minor=15999999: commercial_cap_exceeded.
- Set AUTO qty to 3: hold due to the delivery cap (and price cap also exceeded).
- Mark PRICE-A2 APPROVED: price_missing_or_ambiguous:AUTO.
- Reduce budget_units to 5: reviewer cannot run; HOLD.

Real proposals require a protected source of truth, authenticated client and approver, exact approved schedule/rates, capacity assessment, taxes/discounts/terms, risk/legal review, persistent idempotency, controlled revision and approval bound to the exact document. The lab does not calculate tax, margin, discounts, resource concurrency or contractual terms. Never send this synthetic proposal.
