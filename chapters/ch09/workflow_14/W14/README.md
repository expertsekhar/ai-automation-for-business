# Workflow 14 — AI-powered document and policy search

A fully offline miniature search engine, teaching the retrieval half of an AI search architecture. Actual BM25 relevance scoring and concept-count cosine ranking run on eligible synthetic section chunks, then reciprocal rank fusion (RRF) combines ranks. This does not use a learned embedding model, real vector store, LLM or external source system. No publication is performed.

## Portable checks (Node.js 20+)
```sh
node test_workflow.js
# After changing fixtures or Code source:
python3 rebuild.py
node test_workflow.js
```
31 scenarios passed, embedded Code nodes using mock n8n input only. Python is needed only for rebuilding.

## Run in isolated n8n
1. Import W14_Document_and_Policy_Search.json; keep inactive/unpublished.
2. Inspect Seed Policy Corpus request: employee of ACME, as of 2027-01-12, query "TRV-101 travel expense claim deadline", top_k=3.
3. Run Scope and Chunk Documents. Four eligible chunks; because the query includes exact code TRV-101, hybrid search scopes further to two sections of the applicable version.
4. Hybrid Retrieve and Fuse scores raw lexical tokens with BM25 (k1=1.2, b=0.75), and simple concept-count vectors with cosine. Lexical candidates have positive BM25, vector candidates similarity >=0.20, final coverage >=0.40. Compute RRF = sum(1/(60+rank)) for the available ranks. All rankings tie-break by chunk_id before rounding display scores.
5. Search results: TRV-101:v2:S01 first (BM25 1.730976, cosine 0.820783, lexical/vector rank 1, RRF 0.032787); TRV-101:v2:S02 second (BM25 0.452838, cosine 0.559017, rank 2/2, RRF 0.032258). Result snippets are original source quotes; publication_permitted=false.
6. Test query "travel expense claim deadline" without explicit code, then unknown or restricted codes. Change as_of to 2026-12-23 or 2027-02-01, verifying half-open policy intervals. Real-world search may need code normalization and ambiguity controls beyond this toy parser.

The BM25 statistics are computed on the scoped chunks, then any explicit document-code subset. The small corpus and thresholds are illustrative, not calibrated. Sparse concept counts are not neural embeddings. Corpus data, identities, dates and policies are synthetic; do not infer live company rules. A real search service must authenticate authorization before retrieval, enforce per-document ACL at the storage/query layer, address version/revocation/cache changes, preserve provenance and qualify relevance, latency and zero unauthorized output on adversarial tests.
