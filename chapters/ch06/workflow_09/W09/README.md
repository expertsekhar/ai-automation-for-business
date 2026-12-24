# Workflow 09 — Failed transaction detection, retry and escalation

An offline state-machine simulation. It does not send a request, sleep, execute a payment, modify a record, persist a retry ledger, or send an alert. Scripted outcomes and the authorized flag are synthetic assertions, not trusted production evidence.

## Portable tests (Node.js 20+)

```sh
node test_workflow.js
```

No dependencies, API key or network needed. The harness executes embedded Code nodes using mock n8n input, validates connectivity and the seed, then mutates the fixture. After changing source or fixture, run `python3 rebuild.py`, then the tests.

## Isolated n8n sandbox

1. Import W09_Failed_Transaction_Recovery.json as a new workflow. Keep unpublished/inactive.
2. Inspect the manual trigger and four Code nodes. Execute manually.
3. Inspect classification; confirm fixed policy max_attempts=3 total (including prior attempts) and base_delay_seconds=2.
4. Inspect the simulation and summary. Each scripted response is consumed at most once; delays are proposed values only. No retry when the last effect is unknown, permanent failure, success, authorization missing, cap reached or script unavailable.
5. Change only the synthetic seed to test a fault; never attach a real mutation connector.

| ID | Expected outcome | New simulated attempts |
|---|---|---:|
| TX-001 | NO_ACTION | 0 |
| TX-002 | RECOVERED | 2 |
| TX-003 | ESCALATE | 2 |
| TX-004 | ESCALATE | 0 |
| TX-005 | RECONCILE | 0 |
| TX-006 | ESCALATE | 0 |
| TX-007 | ESCALATE | 0 |
| TX-008 | RECONCILE | 1 |

Counts: 8 transactions, 1 NO_ACTION, 1 RECOVERED, 4 ESCALATE, 2 RECONCILE, 5 simulated attempts. dispatch_permitted=false always. RECOVERED means the script returned CONFIRMED_SUCCESS; it is not a real transaction confirmation. With one prior attempt, proposed delays 2 then 4 seconds. No jitter or actual waiting in this deterministic sandbox.

## Production design

Persist attempt state, idempotency key, immutable payload hash and provider receipt. Require authorization and evidence of no side effect before retry, or a formally supported idempotent retry contract including uncertain-response recovery. Reserve attempt budgets atomically, respect server retry instructions and deadlines, apply capped backoff and jitter, use rate controls and a dead-letter/review queue, and reconcile provider state with a human before replaying uncertain results. Link business and execution IDs; retain minimal redacted evidence, and require approved escalation. Do not treat an HTTP timeout as proof of failure.

verification.txt records portable checks only. No actual n8n runtime, external API or paid AI call was exercised.
