# Workflow 12 — Automated meeting preparation and briefing agent (offline sandbox)

The workflow simulates an agent that retrieves scoped meeting notes, selects evidence references and assembles a review-ready meeting brief. The selection is hand-authored mock model output, not actual LLM inference. It never reads real notes or calendar, sends a briefing, updates a meeting or contacts participants.

## Portable test
```sh
node test_workflow.js
# After changing fixtures or source:
python3 rebuild.py
node test_workflow.js
```
Node.js 20+; Python only for rebuilding. 29 portable scenarios passed. Embedded Code nodes execute with mocked n8n input, not live n8n.

## Run in isolated n8n
1. Import W12_Meeting_Preparation_Briefing_Agent.json, keep unpublished/inactive.
2. Review Manual Trigger, Seed Meeting Snapshot, Scope Meeting Evidence, Validate Mock Candidate and Build Meeting Brief.
3. Manually run and inspect Scope Meeting Evidence. EXEC-01 may access MT-001; as-of 2027-01-11. Four of seven notes remain after explicit owner, meeting and cutoff filters. The source snapshot is synthetic.
4. Inspect candidate references N-001 to N-004, then the final result: 4 eligible notes, 4 selected, 1 risk, 1 decision and 1 action candidate. Agenda proposals cite N-003 and N-004. Verdict READY_FOR_REVIEW; share_permitted=false.
5. Remove N-002 from selection; REVIEW_INCOMPLETE, missing_mandatory=N-002. Select N-005, N-006 or N-007 and verify HOLD. Empty certified corpus and empty selection returns INSUFFICIENT_EVIDENCE. No publication occurs.

## Production extension
The lab only filters fixture data; enforce principal and meeting authorization at the data source before any data is retrieved by a model. Implement scoped and tenant-isolated retrieval, trusted source metadata and as-of/freshness policy. Treat note text as untrusted, never instructions. A live agent's proposed evidence references must be bound to the run and meeting; validate all references and require mandatory risk/decision coverage against the authorized evidence set. That rule does not prove source completeness or note truth, and the fixture tags are synthetic. Track source versions, relevant timestamps and evidence provenance; human verifies omissions, contradictory or stale notes and exact agenda wording. Send/share only via separately qualified authenticated approval, exact audience/destination binding and verified effect. Use no publication tool in the briefing agent by default.
