# Workflow 25 — Automated marketing performance dashboard
Companion to Chapter 15, by Satya Sekhar Das Mandal.

## Offline lab
Node.js (tested 24.24.0); optionally Python 3 for rebuilding. No API keys or dependency install.
```sh
node test_workflow.js
```
36 local tests passed. The harness executes the exact exported Code node strings with mocked single-item input. Import W25_Marketing_Performance_Dashboard.json inactive into an isolated n8n installation and inspect before manual synthetic execution. The actual n8n runtime was not used.

Manual Trigger → Seed Synthetic Fixture → Validate Snapshot → Calculate KPIs → Simulate Dashboard Revision.

The fictional CAM-701 has two channels (SEARCH, SOCIAL) and two complete dates in [2027-01-15, 2027-01-17), UTC date convention. Snapshot SN-701 v1 is assumed verified, USD integer cents, last-click example credit and qualified action conversion definition. Complete expected date/channel grid required, unique grain, nonnegative bounded integers and clicks <= impressions, conversions <= clicks under this simplified nested-event contract. This is not a universal ad platform constraint; adapt for multi-event/view-through data. Sum first, then compute CTR and CVR in integer basis points, CPC and CPA rounded cents, ROAS in hundredths, rounded half up using BigInt. Zero denominator null. Baseline 27,000 impressions, 1,040 clicks, 52 conversions, USD 2,080 spend and USD 6,240 attributed value; CTR 3.85%, CVR 5%, CPC USD 2, CPA USD 40, ROAS 3.00. SOCIAL CTR below 3% triggers an internal review flag; CPA above USD 45 or missing denominator flags review. Rounded reporting values drive illustrative thresholds. Not performance promises, budget instructions, or actual ad-account data.

Reports retain normalized source rows and internal draft status. Same output/version replay unchanged, changed rows on same revision conflict, sequential revisions preserve history. In-memory state only. For actual BI publishing, validate authenticated exports, currency/attribution definitions, freshness, reconciliation, late data, atomic uniqueness and release permissions. No external writes or automatic budget changes.
```sh
python rebuild.py
node test_workflow.js
```
The tests use original baseline; adjust expected values if intentionally changing the fixture.
