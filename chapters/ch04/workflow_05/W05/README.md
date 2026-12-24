# W05 — Webhook-driven customer enquiry processing

Chapter 4 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Safest start: manual fixture workflow
Import W05_Manual_Fixture_Test.json in a sandbox. Leave inactive/unpublished. Run manually. Eight fixture rows return 4 RECEIVED_FOR_REVIEW and 4 REJECTED. Review-proposed queues are SALES_REVIEW, SUPPORT_REVIEW, BILLING_REVIEW and GENERAL_REVIEW. No ticket, CRM row or email is created; no LLM runs.

## HTTP test (optional, local instance)
Import W05_Webhook_Customer_Enquiry.json. Header authentication is selected but intentionally has no credential. Webhook node version 2.3 targets a compatible n8n version (documented available from 3.5); for an older install, configure an equivalent Webhook node in the editor and confirm behavior. Never change authentication to None to make testing easier. In the Webhook panel create/select a Header Auth credential named e.g. X-Lab-Key with a fresh random secret value. Use POST, path w05-enquiry-lab, response when last node finishes, first entry JSON. Keep workflow unpublished. Select Listen for Test Event and copy the exact Test URL shown. Use loopback on a local test host. Do not put the header secret in a workflow, URL, screenshot, shared terminal history or export.
Example shell (secret enters through a prompt; use a dedicated synthetic key and unset after test; local users may still inspect running command arguments):
```bash
read -r -s -p "Lab key: " LAB_KEY; echo
read -r -p "Exact local Test URL: " TEST_URL
curl --silent --show-error --fail-with-body \
  -X POST "$TEST_URL" \
  -H "Content-Type: application/json" \
  -H "X-Lab-Key: $LAB_KEY" \
  --data '{"enquiry_id":"E-001","customer_ref":"C-100","category":"SALES","message":"Request a demo."}'
unset LAB_KEY TEST_URL
```
Expected response body: {"status":"RECEIVED_FOR_REVIEW","enquiry_id":"E-001","proposed_queue":"SALES_REVIEW","ticket_created":false}. Test missing and incorrect credentials (should not execute the workflow), then an invalid category (application REJECTED). Re-arm the test listener for each request as needed. Stop listener and keep unpublished. The simple last-node response has normal successful transport status for both preview success and domain rejection; use explicit HTTP 4xx responses in a production API, after version-specific verification.
 
## Verification and production gaps
Run `node test_workflow.js` (Node.js with Object.hasOwn), or edit intake.js and fixtures.json, `python rebuild.py`, rerun tests. Offline harness executes the actual embedded JS with mocked webhook envelopes, including a fake header, but never authenticates HTTP or runs n8n. Real transport, response status and header authentication need sandbox verification. Input accepts exactly enquiry_id, customer_ref, category and message, bounded IDs and text. The repeated preview returns the same proposal but does not deduplicate; require durable unique identity, verify customer ownership and authorize caller against trusted records before any ticket effect. Enforce TLS, rate/request-size limits at ingress and gateway, credential rotation, monitored delivery and minimized execution retention. Do not expose a real endpoint without review.
