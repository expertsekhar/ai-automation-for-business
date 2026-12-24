# Workflow 17 — MCP-enabled enterprise database assistant

An actual local Python MCP FastMCP server and SDK client, tested with Python 3.12 and mcp 1.29.0 (negotiated protocol 2025-11-25). The newer 2026-07-28 protocol uses a different lifecycle; these files intentionally pin the verified legacy-compatible SDK. All data is fictional.

## Run
Create a virtual environment, activate it, install requirements, and create a fresh fixture:
```sh
python -m venv .venv
# macOS/Linux:
source .venv/bin/activate
# Windows PowerShell alternatively: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python seed.py orders.db
python client.py --db orders.db --role SALES
python client.py --db orders.db --role FINANCE
python test_lab.py
```
The client starts the stdio server as a subprocess and negotiates the protocol; no HTTP port, external endpoint, model or API key.
Seed refuses an existing file. The server opens SQLite in read-only mode and uses fixed parameterized queries. For ACME C-001, open IDs O-101 and O-102; FINANCE total INR 20,000 (2,000,000 paise) excluding the closed order. SALES totals are denied. C-002 is authorized but has no open orders; other-tenant C-999 returns unavailable.

Tools: list_open_orders(customer_id, limit=5), open_order_total(customer_id). Resource guide://orders and prompt order_review are discoverable. Limits 1–10; truncated flag means more matches exist (no pagination implementation). Amounts are order face values, not actual receivables. No free-form SQL.
27 actual stdio checks verify negotiated version, discovery, resources/prompts, role and tenant filter, input bounds, row projection and unchanged DB bytes. An SDK dependency warning concerning a forward reference appeared on stderr in this runtime; tests passed. No model-driven tool selection or remote authentication tested.

## Trust boundary
The tenant and role are **trusted launch arguments selected by the local test host**, not authenticated identities. Do not offer these arguments to an untrusted model or user as a privilege mechanism. Real deployments require identity mapping, database-enforced access, authorization by principal, credential isolation and row-level controls. No remote transport or OAuth is configured. n8n integration would require a separately qualified compatible remote MCP service, configured credentials and an explicitly selected tool set; no n8n workflow or live n8n run is included.
