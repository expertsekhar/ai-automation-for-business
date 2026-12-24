# W02 — Intelligent shared-inbox classification and routing

Companion lab for *AI Automation for Business*, Chapter 2, Satya Sekhar Das Mandal.

## Run locally (no API key or paid inference)
1. Import **W02_Shared_Inbox_ML_Routing.json** into your test n8n instance with its JSON import option.
2. Keep the workflow inactive/unpublished. Inspect its five nodes, which contain no external connector, credential, or send/write operation.
3. Execute manually. The final summary should be 14 input rows, 5 proposed queues, 8 REVIEW, and 1 DUPLICATE. SLA counts: 2 OVERDUE, 3 DUE_SOON, 6 ON_TIME, 3 NOT_EVALUATED.
4. For manual reconstruction, create one Manual Trigger and four Code nodes in JavaScript / Run Once for All Items mode. Copy each node's jsCode from the JSON. The builder injects training.json and inbox.json into the corresponding Code nodes, so source fragments are not standalone complete nodes.
5. For portable tests, run **node test_workflow.js**. Node.js built-ins only. The harness executes the same JS from the actual workflow JSON with emulated $input.all(). It is not a live execution of the n8n engine.
6. To regenerate the portable JSON after modifying data or source, run **python build_workflow.py**, then retest. Python standard library only.

## Method
A toy Multinomial Naive Bayes classifier trains on 24 synthetic texts, six per queue. The test cases are separate synthetic texts. An allowlisted four-category proposal is permitted only if at least two distinct known tokens exist, the normalized top score is at least 0.78 and its lead over the second is at least 0.40. A normalized model score is not calibrated confidence. Screening and duplicate handling precede the model. All outputs are simulation-only recommendations, not actual forwarding, emails, queue changes, or business writes.

## Time and identity
The lab clock is fixed at 2027-01-15 12:00 UTC. NORMAL uses a four-hour response target; URGENT uses one hour. These are arbitrary wall-clock targets, not actual contractual SLA clocks. At or after due time is OVERDUE, <=30 minutes before due is DUE_SOON, otherwise ON_TIME. The urgent flag represents trusted test metadata, never free-text urgency. Incomplete/invalid metadata and exact duplicates may lack a valid SLA. Counts are per-row, so the conflict review row is counted separately from the earlier proposed route. Production metrics should deduplicate to the correct service entity.

An identical event ID and identical payload within the current batch yields DUPLICATE. A repeated ID with different payload yields REVIEW. A distinct message in the same thread is not a duplicate. The lab decision list does not implement durable cross-execution idempotency or retrospective revocation of an earlier proposal. Production designs require a durable source/event key, collision handling, immutable audit record, and controlled thread-level routing. Do not use the toy model or phrase screen as a production security or routing boundary. Use representative labeled data, calibrated scores if needed, per-queue evaluation, human approval and privacy controls.

Only synthetic examples are included. No external requests or paid API calls are made.
