# Workflow 43 — Customer retention opportunity alerts

Inactive n8n teaching export. Ten fictional active/ended subscription profiles, equal 14-day usage windows Jan 22–Feb 4 and Feb 5–18 2027; evaluation Feb 19. Evidence references and permission flags are modeled, not live authorization or monitored usage. No predictive model or churn probability is computed. No contact, discount, offer, case or subscription update.

## Run locally
Node.js (tested 24.24.0); no dependencies. Run `node test_workflow.js`. `verification.log` includes 50 named tests and baseline output. After modifying fixture or JS, run `python rebuild.py` (Python 3) and rerun tests; expected baseline values may need legitimate adjustment. Optional inactive import into isolated non-production n8n; actual n8n engine execution was not tested.

## Baseline
Rule: at least 10 prior events, decline at least 50%, renewal within 0–30 calendar days inclusive. Displayed decline in basis points floored; compare using exact integer inequality. No alert when baseline insufficient or rule not met; past renewal date routes data review. Cancellation request precedes unresolved service case, then active status, data and signal; promotional contact restrictions gate opportunity alerts. Denied/unknown permission, contact less than 14 days ago, or existing outreach suppress the alert. 
CUST-01 and CUST-02 opportunity drafts; 05 permission denied, 06 cooldown, 10 active outreach suppressed; 07 service recovery, 08 cancellation support, 03/04/09 no alert; zero data review. Review service/cancellation needs separately, do not turn them into a retention campaign or block a customer from leaving. 

Production needs independently authorized, complete usage and subscription records, versioned units/windows, reliable outage/seasonality context, contact preference enforcement at send time, transparent alternatives, audit and trained human review. No protected attributes or personal profiling; do not treat rule as a churn probability or deny service based on it.
