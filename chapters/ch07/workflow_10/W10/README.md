# Workflow 10 — Automated email summarization, action extraction and draft generation

A reproducible offline n8n lab using synthetic email lines and **hand-authored mock model responses**, not running an LLM. The model-like candidate selects source IDs and an intent. Deterministic validation resolves selected IDs to exact source lines and produces only a static reply template for human review. It never reads a mailbox, calls AI, sets a recipient, sends a message or creates a mailbox draft. No paid API or credentials required.

## Portable test (Node.js 20+)
```sh
node test_workflow.js
# If fixture or source is changed:
python3 rebuild.py
node test_workflow.js
```
The harness checks JSON topology, input seed, the schema's required field names, then executes embedded Code node bodies with mock `$input.all()`. It is not an actual n8n runtime test or evaluation of a real model. 38 scenarios passed. See verification.txt.

## Import into isolated n8n
1. Import W10_Email_Summarization_Action_Extraction_Draft.json as a new, unpublished/inactive workflow.
2. Review Manual Trigger and four Code nodes: Seed Synthetic Emails, Prepare and Screen, Validate Mock Model Output, Build Review Drafts.
3. Run manually; inspect the last node output. Input has eight independent email cases, each with mock provider status/raw text.
4. Confirm totals: 8 messages; 3 READY_FOR_REVIEW; 5 REVIEW_REQUIRED; 2 draft texts; 3 candidate action lines. send_permitted is always false.
5. Edit only synthetic fixture data; do not connect mail read or send nodes.

| ID | Expected outcome |
|---|---|
| M-001 | ready; three summary lines, two candidate actions, acknowledgement draft |
| M-002 | ready; two summary lines, no actions, no draft |
| M-003 | ready; two summary lines, one candidate action, clarification draft |
| M-004 | review; suspicious_input_marker |
| M-005 | review; invalid_evidence_reference |
| M-006 | review; provider_refusal |
| M-007 | review; provider_incomplete |
| M-008 | review; invalid_json |

The prompt.txt and schema.json are starting assets for a live-model adapter; the offline seed intentionally contains mocked output. The strict Code gate additionally checks ID binding, reference existence, array bounds, uniqueness, actions contained in summary, and no-reply/action consistency. It cannot establish semantic completeness or whether quoted assertions are true. Marker matching is a **narrow illustrative heuristic**, not an injection defense by itself. Human review is mandatory.

## Optional live extension (not executed; requires separate authorization/budget)
- Use a separate copy of the workflow and an approved synthetic dataset. In n8n, add Basic LLM Chain, connect a supported Chat Model sub-node, and use the provider credential store; select a model that supports the required structured output. Do not put secrets in expressions, exports or source.
- Evaluate model availability, current pricing, retention and region against approved policy. Use the prompt as developer/system instructions with the individual email JSON as untrusted user data, not concatenated into privileged instruction text.
- Process exactly one email per call; attach Structured Output Parser with schema.json or use a provider's schema-constrained mode when supported. Verify actual node output; model/parser output and errors need normalization to the closed adapter envelope. For OK, serialize the parsed candidate object to raw JSON, preserving the original message_id association outside the model. For refusals, incomplete outputs and failures, map to REFUSAL/INCOMPLETE/ERROR with raw:null. The mock adapter is not a drop-in live connector; implement and qualify joining results back to the original input by stable identity before executing validate.js.
- Retain deterministic checks and draft templates. If no authorized approved data or budget, do not dispatch a model call. Never add sending or action tools to the model.
- Evaluate against human-labeled summary and action IDs, unsupported action rate, cross-message leakage, prompt-injection attempts, cost and latency before pilot. Verify independently in a live test sandbox.

Official docs:
https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.chainllm/
https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.outputparserstructured/
https://platform.openai.com/docs/guides/structured-outputs
