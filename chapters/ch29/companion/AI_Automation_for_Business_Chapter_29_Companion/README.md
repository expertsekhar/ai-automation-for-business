# Chapter 29 — Production Deployment, Monitoring and Optimization

Workflow 49 companion: offline, review-only reliability gate. No API calls or real-world actions.

## Run tests
From this directory:

```bash
python -m unittest discover -s tests -v
```

## Demo

```bash
PYTHONPATH=. python examples/demo.py
```

## Production gaps
This is a teaching simulation. Use a transactional database with unique keys and an outbox, real tenant authentication, persisted cost accounting, bounded queues, jittered retry scheduling, redacted telemetry, and a controlled human approval workflow before production use.
