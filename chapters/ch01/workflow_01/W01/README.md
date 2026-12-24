# W01 — Business enquiry intake and classification
Companion lab for *AI Automation for Business*, Chapter 1, by Satya Sekhar Das Mandal.

## Run without API charges
- Import `W01_Business_Enquiry_Triage.json` into a test n8n instance via its JSON workflow import.
- Inspect all four nodes and ensure the workflow is inactive (unpublished if your version uses publishing).
- Execute manually. The summary node should return 9 records: 3 proposed routes, 5 review items and 1 duplicate. No emails, CRM writes, API calls or other external actions occur.
- If import is unavailable, create a Manual Trigger and three Code nodes in JavaScript mode, Run Once for All Items. Copy seed code from the workflow JSON and then `classify.js` and `summary.js` into their respective nodes. Connect in order.
- Local verification: `node test_workflow.js` (Node.js built-ins only). This runs the JavaScript carried in the actual workflow JSON using an emulated `$input.all()`; it does not launch n8n.
- Run `python ai_shadow.py` for a simulated LLM proposal; `python -m unittest -v test_ai_shadow.py` exercises output validation. Python standard library only.

## Optional live AI proposal
Set `OPENAI_API_KEY` securely in your local environment and `OPENAI_MODEL` to a model available to your project supporting Responses API strict structured outputs. Run `python ai_shadow.py --live` only if you authorize the cost and transmission of the included synthetic E005 message. One request, 30-second timeout, no automatic retry. The result remains REVIEW regardless of proposal. This live adapter is illustrative and not tested against a live API here; supported model behavior must be checked. The test suite exercises mocked responses, request structure, and rejection behavior. Do not provide real business data, credentials in the PDF, or production records.

The rule-based lab is the reproducible baseline, not an AI model. The optional LLM path is a shadow proposal, not an autonomous action. Rules and keyword checks are pedagogical, not a security boundary or production prompt-injection defense. Batch de-duplication cannot replace a durable idempotency store. Production rollout requires real data evaluation, controls, policy approval and access management.
