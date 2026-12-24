# W07 — Multi-source data consolidation and reporting

Chapter 5 of *AI Automation for Business*, Satya Sekhar Das Mandal.

## Manual lab
Import W07_Multi_Source_Data_Consolidation.json into an isolated n8n test instance. Keep inactive/unpublished. Run the Manual Trigger; inspect the seed, Consolidate by Account and Create Review Draft. Code nodes run once for all items. No actual CRM, ERP, ticketing, AI or reporting API is connected. No data is sent.
- Inputs: 3 account-master rows; 6 invoice rows (one duplicate, one out of period, one void in period); 5 ticket rows (one duplicate).
- January 2027 issued invoices: 3 unique, INR 4,500.00; 2 open tickets in certified snapshot as of January 31, 2027. The A-001 row has 2 issued invoices / INR 3,000.00 / 2 open tickets; A-002 1 / INR 1,500.00 / 0; A-003 0 / INR 0.00 / 0.
- Run node test_workflow.js for 22 scenarios using actual embedded Code-node JavaScript with a mocked input API. After any edit, run python rebuild.py then rerun tests. No live n8n runtime or third-party connectors were exercised.

## Contract
All three snapshots must be certified complete; the synthetic as_of is the calendar month end. Invoice event date is filtered by YYYY-MM; ticket OPEN count is a point-in-time backlog from the supplied certified snapshot, not tickets created or resolved during the month. This does not reconstruct historical ticket state from current status. The account master is unique by account_id; every invoice and ticket must reference an account, even outside the reporting period. Exact relevant invoice and ticket row repeats are deduplicated, conflicts hold the report. INR-only positive integer minor units; void and outside-month invoices excluded. Fact sets aggregate independently before joining to the account master, preserving zero-activity accounts. An empty certified fact set is valid; incomplete/invalid data HOLD without metrics. Issued value here is issued invoice face value, not cash, revenue recognition or tax reporting. No delivery performed.

## Production extension
Use approved read-only API credentials, source-to-target mapping, validated completeness (pagination, snapshot or watermark), common cutoff metadata, late-data policy, authoritative account ID crosswalk, scoped identity and partitioned storage, decimal/currency policies, durable report keys and reviewed destinations. Avoid raw joins across two one-to-many fact sets. Measure and reconcile source totals before publication. Use synthetic data during testing and redact operational telemetry.
