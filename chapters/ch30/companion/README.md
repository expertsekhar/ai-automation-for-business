# AI Automation for Business — Chapter 30 companion

Workflow 50: Enterprise AI Automation Command Centre. This is an educational, offline, **in-memory** simulation. It performs no financial transactions, user provisioning, API calls, or other external side effects.

## Requirements
Python 3.10+; no external dependencies.

## Run tests
From this directory:
```bash
python -m unittest discover -s tests -v
```

## Run example
```bash
PYTHONPATH=. python examples/demo.py
```

## Important production gaps
No durable persistence, real authentication, event outbox, concurrency control, queue, network integration, or actual tenant identity validation. Do not deploy as a production control plane. See Chapter 30 for the production architecture and acceptance gates.
