# W06 — Automatic CRM contact synchronization (preview)

Chapter 5 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## n8n manual sandbox
1. Import W06_Automatic_CRM_Contact_Synchronization.json into an isolated n8n test environment; leave inactive/unpublished.
2. Execute Manual Trigger, inspect the seed snapshot, the page-chain validation and the final change plan. Code nodes run once for all items.
3. Expected: 2 pages, 8 source rows, 1 duplicate, 7 unique IDs, 1 CREATE, 1 UPDATE, 1 NO_CHANGE, 4 REVIEW, zero writes. Proposed creates/updates carry the normalized candidate, prior expected revision (null for create), and an operation key based on contact ID and source revision. Keys alone do NOT implement persistent idempotency.
4. Run node test_workflow.js for 21 portable scenarios using the actual embedded JavaScript and mocked input. After editing fixture.json or the two JS files, run python rebuild.py and rerun tests.

## Actual loopback mock HTTP exercise (optional)
Node.js 18+ (tested with installed Node 24). The mock listens only on 127.0.0.1 and supports read-only GET /contacts, GET /contacts?cursor=p2 and GET /target. It deliberately returns 429 on its first contact request with Retry-After: 0. No external traffic or API secrets are needed. With no changes to fixture data:
- node test_http.js starts a fresh mock on an ephemeral loopback port; it verifies bounded retrieval and the same change plan, refuses POST, rejects an unknown cursor, and rejects an external destination. It shuts the server down.
- Alternatively, in one terminal run node mock_api.js (default port 8787); in another run node retrieve.js http://127.0.0.1:8787. Stop the server with Ctrl+C afterward.
- In local n8n, you can add a standalone HTTP Request node with GET applied to the mock URL, set JSON response and inspect the body. If n8n is in Docker, loopback refers to the container itself; use an approved isolated network with the mock on the same network, not public exposure. The provided importable workflow is fixture-based, not HTTP-connected. The real HTTP tests run the Node client, not n8n.
- In the client, only numeric Retry-After seconds <=2 are handled for the mock; longer/missing/date-valued delays explicitly defer. Other non-success statuses fail; no redirect is followed. A real client also needs total deadlines, response size bounds, real authentication, snapshot or watermark guarantees, retry policy and pagination semantics.

## Contract and production boundary
The fixture has source_complete and target_complete flags, same snapshot_id per page, a null initial cursor and null terminal next_cursor. Pages must be uniquely linked; cross-snapshot, missing, cyclic or unreferenced pages hold the entire plan. The fixture-specific email rule accepts only synthetic .test addresses with a case-insensitive normalization policy; it is not a general email validator. Identity is stable contact_id, not email. Fields are name/email/active and a source revision; a real target needs separate target concurrency state (e.g. ETag) from source revision. Exact canonical source duplicates are ignored; conflicting source identities or duplicate target identities hold the plan. Inactive source, stale revision, same-revision mismatch and email collision enter REVIEW. Target-only records are not deleted. All inputs synthetic, all output is preview, not consent/marketing authority, no contact is written. For real synchronization, scope tenant and connector credentials, filter authorized fields, protect contact data, ensure target preconditions, durable operation keys, conflict resolution and reconciliation; persist the source checkpoint only after accepted effects or durable exception handling. Test actual CRM contract and policy before enabling.
