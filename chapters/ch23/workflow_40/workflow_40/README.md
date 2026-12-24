# Workflow 40 — Intelligent customer support chatbot

Inactive n8n teaching workflow. The product ACME-SHOP, queries, help articles and effective dates are fictional. This is an offline, single-turn, English-only retrieval-and-answer-validation simulation. It uses exact phrase retrieval of approved public evidence, then compares a pre-populated simulated model response with the selected article's exact text and identifier/version. No embeddings, vector DB, real LLM, customer account access, messaging, live helpdesk or handoff service. The knowledge flags and roles are fixture assumptions rather than live authentication or review attestations.

## Run locally
Node.js (tested 24.24.0); no npm dependencies.
1. Run `node test_workflow.js`.
2. Read `verification.log` for 50 named checks and baseline output. The harness executes actual serialized node code using a one-item adapter.
3. Edit `fixture.json` or source JS; run `python rebuild.py` (Python 3), then tests again. Changed baseline values may intentionally fail their assertions. For a valid simulated answer, the fixture mock must exactly match the chosen article ID, version and approved answer. Never force a match against unapproved evidence.
4. Optional: import inactive JSON in an isolated non-production n8n instance, inspect, keep inactive and manually test. Actual n8n execution has not been tested.

## Baseline
Six KB articles: three eligible public approved current English articles, one expired, one draft and one internal. Ten queries: return window (KB-RETURN v3), shipping cutoff (KB-SHIP v2), reset password (KB-RESET v4) produce drafts; unknown, multi-topic, human request, account-specific, suspected override, unsupported language and expired-only evidence produce seven handoff drafts. No response, escalation or account action sent. Exact English phrase guards are deliberately limited; they do not guarantee detection of prompt injection, sensitive requests or human intent. Production requires independent access controls, authorization, comprehensive evaluation, reviewed KB content, secure escalation, privacy protections and a human path. No exact-phrase demo should be used as a production security boundary.
