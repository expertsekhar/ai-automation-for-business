# Workflow 11 — AI-powered personal executive assistant (offline sandbox)

The workflow is a deterministic simulation of an agent's proposed tool plan and a review gate. The plan and approval are hand-authored fixture assertions, not real model output or authenticated human approval. It produces a daily executive briefing from synthetic calendar/task data. It never accesses a real calendar/mailbox, calls an LLM, creates a task, sends a message or waits for a reviewer.

## Portable test (Node.js 20+)
```sh
node test_workflow.js
# After changing fixtures or source:
python3 rebuild.py
node test_workflow.js
```
35 scenarios passed. The harness checks the embedded Code node JavaScript, node connectivity, seed fixture and outputs using mocked n8n input. It is not a live n8n execution.

## Execute in an isolated n8n environment
1. Import W11_Personal_Executive_Assistant.json as a new unpublished/inactive workflow.
2. Review Manual Trigger, Seed Executive Snapshot, Prepare Scoped Context, Dispatch Mock Tool Plan and Build Executive Brief.
3. Run manually. The fixture is for EXEC-01 on 2027-01-12, max 3 calls.
4. Confirm two calendar items (EV-001, EV-002) ordered by start, two open due tasks (T-002 overdue, T-001 due today), three simulated calls and a PENDING_REVIEW follow-up draft proposal for T-002. Other user's items, later date items and closed tasks are excluded from output.
5. Change only the fixture decision to APPROVE or DENY. Observe SIMULATED_APPROVAL_ONLY or DENIED. write_permitted=false ALWAYS. The proposed action is not sent; the workflow contains no write or live approval node.
6. Modify tool names, args, call IDs, order, budget and scope; confirm fail-closed HOLD. A two-call plan containing calendar and open tasks only returns NOT_REQUESTED with no proposal.

## Production extension (separately qualify)
The input fixture contains synthetic records for multiple owners to demonstrate filtering. It is not a security boundary. In production use trusted authenticated principal/tenant claims and enforce access control at the source before querying/releasing any data. A real agent can use a model with allowlisted read tools; bind the user and date server-side, validate arguments, budgets and returned scope, and isolate tool data from instructions. Use real time-zone-aware intervals. Separate persisted state and evidence from model conversation context. A human approval service must bind authenticated reviewer, exact versioned action/payload digest, expiration and request identity; denial, stale approval or state change blocks dispatch. Use atomic state transitions, idempotency and reconciliation before effect. Do not treat the lab's mock decision as authority. Consult current n8n AI Agent and human-in-the-loop tool documentation.

No real data, credentials or network required.
