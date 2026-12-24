# Workflow 37 — Vendor onboarding and document validation

Inactive n8n teaching export, synthetic organization records and document review metadata only. No real identity document, account number, tax ID, file scanning, OCR, external registry, bank verification, model API, or vendor master update is included. The role and prior validation flags are fixture assumptions.

## Local verification
Requires Node.js (tested Node 24.24.0), no packages. 
1. Run `node test_workflow.js` and read `verification.log`.
2. Edit `fixture.json` and JS sources as appropriate; run `python rebuild.py` (Python 3) to reconstruct serialized code. Rerun tests; changed fixture values may intentionally fail baseline assertions.
3. Optional: import into a non-production n8n instance and keep inactive. The local harness executes serialized JS with one simulated input item. The actual n8n engine has not been exercised.

45 checks cover scope, snapshot, identity matching, unique evidence, validity inclusive of today, scan and reviewer metadata, duplicate registry review, independent bank evidence and exact 30-day age. APP-A is ready for human review; APP-B expired insurance; APP-C missing registration; APP-D pending bank evidence; APP-E duplicate registry. The fixed generic policy is fictional, not a statement of document/legal requirements. Ready for human review is not approved. Review-only evidence references in output, no actual scans, vendor creation, activation, bank verification or external write.

## Production extension
Use an isolated upload quarantine, trusted malware scanner, restricted OCR/extraction service with source coordinates and authorized document reviewers. Verify registry and bank ownership through approved independent channels. Avoid storing raw banking information in model input or logs. Use authoritative duplicate resolution, segregation of duties, current-state checks and an audited master-data change process. Never create or activate vendors based on an AI result alone.
