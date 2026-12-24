# Workflow 26 — Customer feedback and market sentiment intelligence
Companion to Chapter 15, by Satya Sekhar Das Mandal.

## Offline lab
Node.js (tested 24.24.0), optional Python 3. No network for the JavaScript tests.
```sh
node test_workflow.js
```
36 local exported-code tests passed. Import W26_Feedback_Sentiment_Intelligence.json as inactive in an isolated n8n installation, inspect and manually execute the synthetic fixture only. Actual n8n runtime not used.

Manual Trigger → Seed Synthetic Fixture → Validate Feedback → Classify Feedback → Aggregate Insights → Simulate Insight Report.

Eight short fictional English comments from owned survey and approved review export fixtures share one tenant, brand and batch. Source authorization is a trusted fixture, not an actual permission system. The text check is narrow ASCII syntax, NOT PII detection or redaction. The rule classifier checks positive/negative/neutral tokens, flags explicit negation as UNCLASSIFIED, contradictory signals MIXED, unknown signals UNCLASSIFIED. It assigns one known theme, MULTIPLE, or OTHER. Mixed, unknown, ambiguity and non-single-theme cases flag manual review. It cannot understand sarcasm reliably or generalize beyond the examples. Aggregate baseline: POSITIVE 2, NEGATIVE 3, NEUTRAL 1, MIXED 1, UNCLASSIFIED 1; review 2. Only SETUP reaches theme threshold 3; 5 records are in hidden theme groups. Report contains no raw text or individual IDs; input remains in workflow data and execution logs. Small-group suppression is NOT anonymity or a guarantee against inference; overall sentiment counts can be small, so keep output internal and apply appropriate privacy/aggregation review before any external use.

Reports compare aggregate output and batch/revision identity. Different inputs that yield same aggregate and same declared batch version may replay; production needs immutable trusted batches, a secure version/digest and durable uniqueness. Exact aggregate replay has no second report. Changed report under same revision holds; valid next revision preserves prior report. No identity profiling, targeting, customer contact, live source, or external write.
```sh
python rebuild.py
node test_workflow.js
```
The test harness expects original fixture. Modify it deliberately and update baseline expectations.

## Optional supervised NLP lab
```sh
python -m pip install -r requirements.txt
python sentiment_demo.py
```
Run in an isolated Python environment with pinned scikit-learn 1.8.0. The 30 manually authored training comments and 15 distinct held-out comments are toy data, not a representative evaluation. Fit TF-IDF + logistic regression, print confusion matrix and macro F1. This classifier is independent of the n8n workflow; it has three classes only and does not include the workflow's ambiguity or privacy gates. Do not deploy it. See ml_verification.log for actual output.
