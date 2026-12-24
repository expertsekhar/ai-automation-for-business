# Workflow 20 — Intelligent lead scoring and sales assignment

Offline, deterministic scoring baseline and simulated assignment. Separate optional actual logistic regression exercise on synthetic records; its predictions are NOT used for routing. No live CRM, model API, n8n runtime, email or actual assignment.

## Run
With Node.js 18+ run `node test_workflow.js`. To change fixtures/source, run `python3 rebuild.py` after editing and retest. Import W20_Lead_Scoring_Sales_Assignment.json as a new inactive workflow in an isolated n8n sandbox, inspect and run manually. The harness executes the exported Code node bodies against a simulated single-item input. Actual n8n runtime not tested. Do not attach external side effects.

## Score and routing
ACME L-200, as of 15 Jan 2027, verified SOFTWARE (25), MID/LARGE (15), covered EAST/WEST (10), DEMO_REQUEST (35; WEBINAR 15; NONE 0), age <=7 days (15, otherwise 0). Eligibility requires known features, activity age 0–30 days, valid version, matching permission and no suppression. The default score is 100 (not a probability). Priority >=70; 45–69 review; 0–44 low; both latter tiers go to manual review. Select an active in-tenant owner with matching region and segment and load below capacity. Lowest absolute load then lexicographically smallest ID; no cross-tenant routing. REP-B initially load 1 vs REP-A 2; after simulated assignment load rises to 2. Notification is a sanitized internal preview only, sent=false.

State is returned in memory. Reuse it for replay, which returns prior owner without increment or notification; changed feature fingerprint/version, revoked permissions, suppression or now-ineligible owner holds for review. No external writes/outreach. Trust the fixture's launch scope and eligibility records only in this sandbox. 34 exported-code tests passed.

## Optional offline model
Use a fresh Python virtual environment with requirements-ml.txt (tested with scikit-learn 1.8.0 / NumPy 2.3.5). Run `python -m pip install -r requirements-ml.txt` and `python ml_demo.py`. Five binary organizational/declared-interest signals, 1,000 synthetic accounts, 800 train and 200 disjoint held-out. Labels generated probabilistically by an artificial formula, not conversions. AUC 0.8171, Brier score 0.1669; at 0.5 threshold precision 0.7568 and recall 0.4, TP 28, FP 9, FN 42, TN 121. Synthetic metrics do not establish actual conversion accuracy, fairness or calibration. Model is trained and evaluated in memory; it is not deployed nor used by the rule-based workflow.

## Production
Validate purpose and authorization (not inferred from score); exclude sensitive and irrelevant personal attributes. Use independently verified features, record feature timestamps, evaluate leakage, bias, calibration and drift on representative labeled real data under appropriate controls. Compare simple score to model on same held-out population, choose thresholds with actual sales capacity and human review. Provide correction and manual override; track outcomes by segment. Use transactional reservations/unique assignment keys or idempotent CRM adapter, recheck permission and capacity before dispatch. No prospect outreach or automated consequential eligibility decisions.
