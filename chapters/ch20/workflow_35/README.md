# Workflow 35 — AI-assisted cash flow forecasting using business data

Companion to Chapter 20 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Run locally
Node.js 24 (verified v24.24.0) without dependencies:

    node test_workflow.js

After editing source or fixture, run `python rebuild.py`; rerun tests. The inactive n8n graph uses Manual Trigger, Synthetic Fixture and three Code nodes. Test harness executes exact embedded JS with a simulated single-item input. Actual n8n engine, ERP, bank, and model API are untested. No live credentials, postings, payments or transfers.

## Baseline
Fictional ACME/US01, USD. Opening reconciled balance USD 5,000 as of 2027-01-18 00:00 UTC, forecast snapshot 08:55 UTC. The fixture assumes opening balance and eight approved future cash-flow events form one reconciled, non-overlapping set. Four Monday–Sunday calendar weeks ending Jan 24, Jan 31, Feb 7, Feb 14. One unique event and source reference per cash event.
| Week | Expected receipts USD | Planned outflows USD | Downside close | Base close | Upside close |
|---|---:|---:|---:|---:|---:|
| 1 | 4,000 | 3,500 | 3,900 | 4,900 | 5,500 |
| 2 | 3,000 | 5,000 | 700 | 2,450 | 3,500 |
| 3 | 2,500 | 2,500 | -300 | 2,075 | 3,500 |
| 4 | 2,000 | 3,000 | -2,100 | 775 | 2,500 |

The three scenarios apply 60%, 85%, 100% receipt realization assumptions to each week's total receipts, rounded down to integer cents; all planned outflows are unchanged. These are fixed hypothetical stress assumptions, not calibrated probabilities or a predictive ML model. Closing = opening + adjusted receipts - planned outflows; the next opening equals previous close. A fictional USD 1,000 buffer uses strict below-threshold checks. The first week-end below buffer is Jan 31 downside, Feb 14 base, none upside. First negative is Feb 7 downside, none others. Weekly closing flags cannot identify intra-week shortfalls.
- authorize.js checks authorized reviewer, scope, approved policy, opening, 10-minute snapshot freshness, unique events/sources, horizon, amounts, status and exact currency.
- forecast.js computes four weekly buckets, cash paths and observations with bounded integer arithmetic.
- render.js verifies the **simulated** model observations exactly match canonical scenario/date flags. Output is a treasury review draft, not a live forecast model or payment recommendation.
- verification.log: 49 local scenarios, baseline output.

## Exercise and boundary
Change opening balance or an event amount/date; update simulated observations only after independently recalculating the path. Test double-counted source ref, an event outside horizon, or an invented model flag. An input change that alters flags must be reflected in the mocked model response or the workflow holds. Real cash forecast requires aligned cutoff and cash accounts, actual-to-forecast reconciliation, source-granularity rules for partial receipts and recurring payments, FX, tax and accounting review, scenario policy governance, daily forecasts where needed, calibrated modeling and backtesting. Use a model only for bounded interpretation with source evidence, not authority over financial decisions. Internal human review and separately authorized action are required. The fictional buffer and assumptions are not recommendations for any real business.
