# Workflow 30 — AI-powered employee HR policy assistant

Companion to Chapter 17 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Run locally
Use Node.js 24 (verified v24.24.0), no dependencies:

    node test_workflow.js

After fixture or code changes, regenerate the inactive export with Python 3:

    python rebuild.py
    node test_workflow.js

The tests execute the exact serialized Code-node JavaScript with a simulated single-item n8n input. No actual n8n runtime or LLM provider was exercised. Import into a nonproduction n8n instance and inspect the inactive Manual Trigger/Code graph before any manual run.

## Walkthrough
The fictional ACME employee asks "How do I request annual leave?" An assumed trusted session has tenant, role, region, active flag and expiry. A tiny, exact-question router maps four supported questions into three topics. The retrieval stage requires a single applicable published excerpt with current effective/retire dates and matching tenant, region and role. Version 1 has retired; the v2 source is the only current answer. The restricted HR-only excerpt and other tenant's excerpt are never included in model_input. The seed contains these fictional examples solely to test isolation; production retrieval must enforce access before fetching private records.

The model adapter is simulated by fixture.mock_model, which can propose a citation ID only. model_input shows the constrained input that could be sent to an approved model after privacy review. The last node accepts only the single expected citation, reproduces the approved excerpt verbatim, and strips intermediate fixture fields from the final result. It rejects extra text, invented, duplicate or stale IDs, and returns ESCALATE without a policy answer if authority, routing, retrieval or validation fails.

| Stage | File |
|---|---|
| Synthetic Fixture | fixture.json |
| Authorize and Route | authorize.js |
| Retrieve Authorized Policy | retrieve.js |
| Validate Mock and Render | answer.js |

common.js is incorporated into each logic node. verification.log records 36 passing scenarios and baseline output. For training or HR contact, edit both request.question and mock_model.citations as described in the tests. Try an unsupported question, overlapping policy dates or a fabricated citation.

## Production extension
This deliberately narrow extractive RAG-style teaching exercise is not a semantic search service, general-purpose chatbot, live AI integration, privacy boundary, or policy/eligibility decision system. Source approval and authenticity are assumed, and only fictional content is supplied. A real assistant needs server-side authentication and ACL-filtered retrieval before any model call, protected versioned policy ingestion, safe rendering, restricted logs, actual model integration with schema/output checks, broader query understanding and relevance/evaluation tests, adversarial testing, and live authorization rechecks. Return authoritative excerpts or well-verified grounded answers with a clear HR escalation path. Do not expose confidential employee data, case-specific eligibility, or grant requests. No API key is needed.
