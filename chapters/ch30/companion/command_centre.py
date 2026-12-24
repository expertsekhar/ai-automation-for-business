"""Offline, side-effect-free enterprise automation teaching prototype."""
from dataclasses import dataclass, field
from copy import deepcopy

HIGH_RISK = {"invoice_review", "access_change", "refund_review"}
ALLOWED = HIGH_RISK | {"support_route", "lead_followup"}
APPROVERS = {"invoice_review": "finance_manager", "access_change": "security_manager", "refund_review": "support_manager"}

@dataclass
class CommandCentre:
    records: dict = field(default_factory=dict)
    events: list = field(default_factory=list)

    def submit(self, tenant, workflow, key, payload):
        if not all(isinstance(v, str) and v.strip() for v in (tenant, workflow, key)):
            raise ValueError("tenant, workflow and key required")
        if workflow not in ALLOWED or not isinstance(payload, dict):
            raise ValueError("unsupported workflow or invalid payload")
        identity = (tenant, key)
        if identity in self.records:
            prior = self.records[identity]
            if prior["workflow"] != workflow or prior["payload"] != payload:
                raise ValueError("idempotency key reused with different request")
            return deepcopy(prior)
        status = "awaiting_approval" if workflow in HIGH_RISK else "executed"
        record = {"tenant": tenant, "workflow": workflow, "key": key, "payload": deepcopy(payload), "status": status}
        self.records[identity] = record
        self.events.append({"tenant": tenant, "key": key, "event": "submitted"})
        self.events.append({"tenant": tenant, "key": key, "event": status})
        return deepcopy(record)

    def approve(self, tenant, key, role):
        identity = (tenant, key)
        if identity not in self.records:
            raise KeyError("request not found")
        record = self.records[identity]
        if record["status"] != "awaiting_approval":
            raise ValueError("request is not awaiting approval")
        if role != APPROVERS[record["workflow"]]:
            raise PermissionError("role not authorized")
        record["status"] = "executed"
        self.events.append({"tenant": tenant, "key": key, "event": "approved", "role": role})
        self.events.append({"tenant": tenant, "key": key, "event": "executed"})
        return deepcopy(record)

    def audit(self, tenant, key):
        return deepcopy([e for e in self.events if e["tenant"] == tenant and e["key"] == key])
