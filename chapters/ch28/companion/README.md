# Chapter 28 Companion: AI Security, Privacy and Responsible Automation

Offline, standard-library Python teaching example. No cloud account or API key needed.

Run: `python guardrails.py`.
Run tests from this directory: `python -m unittest discover -s tests -v`.

Demonstrates deny-by-default role checks, tenant boundaries, human approval gates and minimized audit events. **Not a production authorization service.** Production must verify signed identity, enforce permissions server-side, use immutable audit storage, implement retention policies and obtain legal review.
