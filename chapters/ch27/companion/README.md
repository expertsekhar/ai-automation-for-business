# Chapter 27 companion — Enterprise AI Automation Platform

This is a **local, dependency-free educational lab** extending the Chapter 26 Workflow 47 review-only SaaS onboarding scenario. It does **not** provision SaaS accounts, send email, or contact production services.

## Run

```bash
python -m unittest discover -s tests -v
python examples/demo.py
```

Requires Python 3.10+ and uses only the standard library.

## Included patterns

- SQLite-backed durable job state and audit trail
- Explicit tenant scoping for job and event access
- Human approval before completing the review-only workflow
- Bounded retries with exponential backoff and dead-letter state
- Transactional outbox record and idempotent completion
- Ten-request demonstration

## Important production limitations

This is not production-ready. It does not implement authentication, distributed leasing, atomic event publication, event consumer idempotency, schema migrations, encryption, RBAC, retention, or monitoring. Do not treat `approved=True` as proof of a real approval; a trusted identity and authorization service must provide that signal. Do not use SQLite as the final enterprise database for distributed workers. The outbox publisher must be implemented separately and tolerate at-least-once delivery.
