# Workflow 18 — MCP-based cross-application business operations with approval controls

A real local MCP client and server, using two synthetic business tables in **one SQLite transaction** (CRM and ticketing). This is not a live CRM/ticketing integration and not a distributed transaction. Python 3.12, mcp 1.29.0, negotiated 2025-11-25, pinned for reproducibility.

## Run
Use a fresh directory:
```sh
python -m venv .venv
source .venv/bin/activate
# Windows PowerShell alternatively: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python seed.py operations.db
python client.py --db operations.db prepare
```
Inspect the exact preview: ACME C-001 CRM ONBOARDING v1 -> ACTIVE v2; ticket T-101 OPEN v3 -> CLOSED v4. The returned UUID and SHA-256 digest bind the stored intent. The preparation creates a staging row but makes no business-record changes.

Manually substitute the values from the preview in the commands below. Review the exact intent before approving:
```sh
python approve.py --db operations.db --tenant ACME --intent UUID --digest DIGEST --decision approve
python client.py --db operations.db apply --intent UUID --digest DIGEST
python client.py --db operations.db apply --intent UUID --digest DIGEST
python test_lab.py
```
Use decision reject to deny in the operator CLI instead. Approval lasts 600 seconds. Approval is NOT an MCP tool. The separate CLI simulates a local trusted operator; no authentication is established. The application compares scope/requester, digest, approver, expiry and record versions before committing. The successful write changes both business tables and creates one audit record; replay returns the same result without more writes. A changed reference requires a fresh preview and approval. The preview UUID/digest are not secret or authority by themselves.

The tests execute actual MCP stdio calls and invoke the approval CLI. 34 checks cover denied unapproved, cross-tenant, cross-requester and wrong-digest attempts; rejection, expiration, stale state, payload tampering, rollback on synthetic ticket failure, duplicate intent and idempotent replay. An SDK dependency warning concerning a forward reference appeared on stderr; tests passed.

## Safety limitations
The caller identity and tenant are trusted launch configuration, the local manager identity is simulated and the SQLite file is under trusted filesystem control. The digest is a consistency check, not a signature or authorization credential; anyone able to edit all trusted DB records could forge state. Do not expose the approve CLI, DB file or shell access to an agent. For production use authenticated human identity and a protected approval service, exact-intent approval, expiry/revocation, scoped execution, audit controls, durable idempotency and separate adapters. Real independent applications cannot use this one database transaction; design outbox/saga reconciliation and compensations. No real system writes, production authentication, OAuth, model calls or n8n execution included.
