# Workflow 24 — SEO-driven blog and newsletter production
Companion to Chapter 14, by Satya Sekhar Das Mandal.

## Offline lab
Node.js (tested 24.24.0), optional Python 3. No network, API or dependency installs.
```sh
node test_workflow.js
python topic_demo.py
```
36 local exported-code scenarios and three separate ranking assertions passed. The harness simulates a single-item n8n input. Import W24_SEO_Blog_Newsletter.json inactive into an isolated test instance; inspect before manually executing. Actual n8n runtime not tested.

## Flow
Manual Trigger → Seed Synthetic Fixture → Validate Editorial Brief → Render Blog and Newsletter → Simulate Editorial Package.

An approved informational brief for workflow checklist, process checklist or automation checklist and two verified facts creates a short Markdown article, title, meta description, proposed URL and newsletter draft. The structured candidate is a mock model output containing format and two fact IDs (MAP then TEST). No live language model or search data is used. The article is deliberately short for a teaching example and requires editorial expansion/verification; it is not a finished SEO article. Title and meta-description bounds are illustrative internal checks, not search-engine ranking guarantees or fixed limits. The URL uses reserved .example; it is not a live webpage. No audience records or recipients exist. Newsletter delivery requires separate authorization, preference checks and confirmation of a published article. All outputs remain REVIEW_REQUIRED; no CMS publishing, sending, indexed page, ranking result or SEO promise.

Same article/revision exact replay creates no extra record; conflicting revision holds. A distinct article attempting the same tenant/brand slug is blocked. Returned in-memory state simulates storage, conservatively preserving earlier revisions and slugs.
```sh
python rebuild.py
node test_workflow.js
```
Adjust tests for deliberate fixture changes. Production needs trusted evidence/brand sources, secure CMS and email connections, review, rights/accessibility checks, sanitization, authoritative preferences/suppression, durable revision/slug uniqueness, release coordination, delivery reconciliation and monitoring.

Optional topic_demo.py ranks four fictional topics from manually assigned relevance, evidence and effort scores. It rejects insufficient evidence, not based on search volume. Three assertions check rank, held topic and duplicate rejection.
