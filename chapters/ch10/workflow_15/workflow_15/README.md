# Workflow 15 — Multi-agent market research and business intelligence

A deterministic, offline rehearsal of specialist roles in an n8n workflow. Fictional ACME data only. No live web research, model calls, database, credentials, side effects, or release action. It is not a real multi-LLM agent system; replace the worker implementations with individually qualified agent adapters later.

## Run locally (Node.js 18+)
1. Extract the ZIP in a fresh directory.
2. Run `node test_workflow.js`. The harness executes the actual Code node bodies from the workflow JSON, simulating `$input.first().json`. 31 scenarios include scope, budget, date boundaries, conflicts and tampered citations.
3. To edit data or code, change `fixture.json` or the relevant JS file, run `python3 rebuild.py`, then rerun the tests.

## Import into n8n
Import `W15_Multi_Agent_Market_Research.json` as a new inactive workflow in an isolated n8n instance. Open each node and check settings; run manually only. The JSON uses Manual Trigger and Code nodes. The code is dependency-free. Actual n8n runtime/import is not tested here. Do not attach publication, web browsing or external actions.

## Stages and baseline
- Supervisor Intake: validates request, initializes trace and resets release flag.
- Demand Specialist: selects two approved evidence records, same tenant/market, no more than 90 days old, at or before as-of date.
- Competitor Specialist and Risk Specialist: independent roles with same evidence filter.
- Independent Review: validates all three outputs and citations from the eligible source records. Conflicting values or fewer than two distinct origins cause HOLD.
- Simulated cost budget: demand 2 + competitor 2 + risk 2 + review 1 = 7 units; no actual API charge. A worker/reviewer cannot run if its allocation would exceed the cap.

Baseline as of 15 Jan 2027: qualified leads 120 (D1,D2); competitor count 5 (C1,C2); onboarding days 14 (R1,R2). The preview status is READY_FOR_HUMAN_REVIEW and publication_permitted=false. All values are fictional. Review is an independent code stage, not an independent store or authentication boundary; the fixture and scope are trusted teaching inputs.

## Try
- Change D2 value to 130: conflicting_evidence:demand.
- Change D2 origin to Survey A: insufficient_evidence:demand.
- Change request budget_units to 6: budget_exhausted at reviewer.
- Change D2 tenant to OTHER: insufficient_evidence:demand.
- Change D2 date to 2026-10-17 (90 days): eligible; 2026-10-16 (91 days): excluded.

No real origin independence is established by distinct text labels. Production needs authenticated authorization, independently trusted source identities, signed or immutable source snapshots, review of methods and comparability, isolated worker contexts, persistent budget reservations, source permissions, external validation, approval and real model evaluation.
