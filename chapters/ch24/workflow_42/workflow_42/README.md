# Workflow 42 — Customer satisfaction analysis and escalation

Inactive n8n teaching export. Survey, invitations, responses, ratings, comments and contact-permission flags are fictional. A delivered invitation is not a response: the observation window has 12 delivered invitations and 10 responses. One invitation and one response per customer in this deliberately narrow contract. CSAT is ratings 4 or 5 / valid responses. Rates use basis points, rounded to nearest; zero denominator is null. No external API, live survey, model, helpdesk, escalation creation, publication or messaging.

## Run locally
Node.js (tested 24.24.0), no npm packages. Run `node test_workflow.js`; inspect `verification.log` for 49 named tests and baseline output. The harness executes the exact serialized node JS using a one-item input adapter. After editing the fixture or JS source run `python rebuild.py` (Python 3), rerun tests; changed baseline values may intentionally fail baseline checks. Optional inactive import into isolated non-production n8n; inspect before manual testing. Actual n8n execution not tested.

## Baseline
Ratings 1:1, 2:2, 3:2, 4:2, 5:3; 5/10 satisfied = 50.00%; 10/12 response rate = 83.33%; 2 nonresponses. Seven comments have accepted mock observations matching an exact cue (four positive, three negative), three responses unclassified. This is not general sentiment analysis; exact English phrase examples and fixture proposals are deliberately narrow. Rating and comment label are independent. Four internal escalation drafts (R-03, R-04, R-08, R-10) for low rating and/or explicit follow-up. Only R-08 has explicit request plus ALLOWED modeled follow-up permission, a review candidate not actual contact. Raw comments are omitted from the output. No evidence of general model accuracy or real customer satisfaction.

Production needs scoped survey/invitation sources, versioned scales, accessible surveys, representative evaluation, appropriate contact permissions, trained reviewers, secure case creation, retention and audit controls. Do not infer sentiment solely from rating, ignore minority feedback, or turn an escalation draft into an automatic marketing message.
