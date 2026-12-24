# Workflow 31 — AI-powered personalized employee learning roadmap

Companion to Chapter 18 of *AI Automation for Business* by Satya Sekhar Das Mandal.

## Run
Use Node.js 24 (verified v24.24.0), no additional dependencies:

    node test_workflow.js

After modifying source or fixture, regenerate the inactive n8n JSON export:

    python rebuild.py
    node test_workflow.js

The harness evaluates the exact serialized JavaScript of each Code node for a single synthetic input. The actual n8n engine, LMS and model provider were not exercised. Import the inactive JSON only into a nonproduction instance and inspect every node before manually executing. No credentials or external operations are configured.

## Baseline
Fictional learner EMP-318 opts in and chooses the topic order AUTOMATION, DATA-VIZ. Time budget is 180 minutes. A trusted session and preference fixture are assumed (not actual authentication). The published, current, tenant/region/audience-scoped catalogue yields DATA-101 (45 min), AUTO-201 (75 min), VIZ-201 (60 min). Both goal courses need DATA-101; the prerequisite is counted once. The mock model supplies the exact permitted course IDs. The result is an optional roadmap draft, not an enrollment, evaluation, or employment decision. No employee suitability or inferred skill score is computed.

- authorize.js validates session, request allowlist, scoped purpose/opt-in, expiry and versioned completion receipts.
- plan.js selects one current approved course per learner goal, recursively resolves prerequisites, avoids duplicates, respects selected topic order and whole-branch time budgets. Unavailable or ambiguous goals, cycles and over-budget branches are deferred. A completed course version only suppresses that same current version. Prior completion is not evidence of employee proficiency.
- render.js verifies that the mocked citation-like course-ID sequence exactly matches the preplanned allowed list. It emits canonical metadata; no free-form model prose, identity record or model input is returned.
- fixture.json includes retired, restricted and cross-tenant fictional examples solely to exercise filtering. Production authorization must precede retrieval, not rely on filtering a raw private catalog within a general workflow.
- verification.log records 46 successful test scenarios and the baseline result.

## Exercises
Change the time budget to 120 minutes and change mock_model.course_ids to ["DATA-101","AUTO-201"]; the reporting goal is deferred. Add a verified DATA-101 v1 completion and update the mock to omit that prerequisite; planned minutes decrease to 135. See test_workflow.js for exact mutations and expected results. Reject invented IDs, altered order, invalid scope or withdrawn opt-in.

## Optional aggregate analytics exercise (not another numbered workflow)
Python 3 standard library only:

    python aggregate_learning.py
    python test_aggregate.py

A static, fictional one-course snapshot has 6 assigned learners in COHORT-A (4 complete) and 4 assigned learners in COHORT-B (2 complete). The example returns 66.7% for A and suppresses all counts for B using a configurable threshold >=5. It rejects duplicate learners, wrong scope, unexpected schema and unsupported states. No learner IDs or grand total are emitted. Eight tests are recorded in aggregate_verification.log. This simplistic threshold does not guarantee anonymity: differencing, intersections, repeated releases and external information can disclose individuals. Establish approved fixed reporting cohorts, access restrictions, disclosure review and purpose-specific retention in production. Do not use aggregate data or recommendations for employment decisions.

## Production boundary
Use authenticated server-side identity and scoped LMS/HR data access, real preference lifecycle, protected approved course catalogue, verified completions, suitable time allowances and accessibility support. Evaluate course recommendations with learners and educators. If integrating a model, minimize the authorized context, use structured output and deterministic validation, test an actual provider, and provide an opt-out and human alternative. Any enrollment must be a separate approved action. Do not assume an opt-in marker is a legally sufficient basis for processing.
