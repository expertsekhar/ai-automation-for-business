# Workflow 27 — Résumé parsing and competency-summary automation
Companion to Chapter 16, by Satya Sekhar Das Mandal.

## Offline lab
Node.js (tested 24.24.0), optional Python 3 to rebuild or extract sample PDF. No network required for the JavaScript tests.
```sh
node test_workflow.js
```
36 local exported-code tests passed. The inactive W27_Resume_Competency_Evidence.json contains Manual Trigger → Seed Synthetic Fixture → Validate Document → Extract Source Evidence → Simulate Review Summary. The test harness runs exact exported Code node strings with simulated single-item input. Actual n8n runtime not used.

The fixture is a fictional, already redacted structured text sample for APP-901. It accepts an authorized synthetic document, scoped version, and a small approved alias taxonomy. Extracts explicit "Skill: ... | Evidence: ..." lines, preserving original skill and exact self-reported text with filtered line reference and normalized alias if known. Unknown names remain present; unsupported lines keep their references for human follow-up, including a document with zero parsed lines. No match-to-job, scores, strengths/gaps, rank, eligibility judgment, recommendation, screening or selection decision. A claim is not verified proficiency; a missing label is not evidence of missing competence. Human reviewers access original authorized evidence and correct extraction as needed. The ASCII grammar does not redact personal information or handle physical PDF line locations, OCR, columns or arbitrary real résumés. Use synthetic data only; raw input remains in workflow state and execution history.

In-memory revision comparison is based on summary output, not an immutable source digest: different unsupported line text at the same references may replay. Real systems require immutable evidence, source coordinates or hashes, secure access, privacy/retention controls, accessibility, qualified human review and durable revision management. No ATS or external write.

## Optional PDF extraction
```sh
python -m pip install -r requirements.txt
python extract_resume.py
```
The provided one-page synthetic_resume.pdf is an original fictional text PDF. Extract_resume.py uses PyMuPDF to extract four "Skill:" text lines and checks three assertions against the fixture. Line references are sequential filtered evidence lines, not physical coordinates. This is not general PDF parsing or OCR. No real document is needed.
After editing fixture or JS, run python rebuild.py then node test_workflow.js; adjust expectations for deliberate fixture changes.
