# Workflow 13 — Internal corporate knowledge assistant

A fully offline, synthetic RAG-style retrieval and extractive response preview. Source sections become versioned chunks, eligible chunks are filtered before scoring, and a lightweight concept-count cosine vector retrieves relevant excerpts. The "answer" is deterministic concatenation of exact source quotes with citations, not LLM-generated prose. There are no neural embeddings, paid API calls, external vector database, real source documents or publication. All example policy values are fictional.

## Run (Node.js 20+)
```sh
node test_workflow.js
# After changing fixtures or Code source:
python3 rebuild.py
node test_workflow.js
```
29 portable scenarios passed. The harness checks exported workflow topology, seed, and embedded JavaScript using mock n8n input, not a live n8n instance.

## Import into an isolated n8n environment
1. Import W13_Internal_Corporate_Knowledge_Assistant.json as a new inactive/unpublished workflow.
2. Inspect Seed Corporate Corpus; the query is "travel expense claim deadline" as of 2027-01-12 (ACME employee).
3. Execute manually: Scope and Chunk Documents retains five eligible section chunks. Source filters include tenant, role, published status, half-open validity interval [effective_from, effective_to).
4. Retrieve Concept Vectors ranks using sparse normalized synonym-count vectors and cosine similarity. Candidate coverage >=0.60 and similarity >=0.20 are illustrative fixture thresholds, not calibrated.
5. Build Extractive Answer returns EVIDENCE_FOR_REVIEW, HR-101:v1:S01 (30-day deadline) then HR-101:v1:S02 (receipts). Source quotes, title, heading, score and coverage are shown. A second result may be relevant context, not necessarily a direct answer. publication_permitted=false always.
6. Set top_k=1, query "quantum physics", or as_of=2026-12-23 / 2027-02-01 to see historical/future revisions. Query unrelated private material; eligible results only. Duplicate active versions HOLD rather than choosing arbitrarily.

The fixture has short predefined sections, not real file ingestion. The simple English tokenizer and hand-written synonyms are educational approximations; no semantic neural model or multilingual support. The source snapshots contain synthetic cross-tenant/restricted records to exercise filtering; enforcement at a real data source must precede any retrieval/logging or model access. Validate authoritative version and ACL changes, revocation, snapshot consistency, effective intervals and deletion. Real RAG needs authorized ingestion, chunking, embeddings, index/search security, grounded generation and evaluation; qualify separately. A quoted policy is not automatically applicable or truthful; human review required.
