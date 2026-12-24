"""Chapter 28: policy-first automation guardrails. Standard library only."""
from dataclasses import dataclass
from hashlib import sha256
import json

SENSITIVE = {"refund", "erase_data", "change_bank_details", "export_personal_data"}
ALLOWED_ROLES = {"viewer": {"read_status"}, "operator": {"read_status", "create_ticket"}, "approver": {"read_status", "create_ticket", "refund", "erase_data", "change_bank_details", "export_personal_data"}}

@dataclass(frozen=True)
class Request:
    tenant_id: str
    actor_id: str
    role: str
    action: str
    resource_tenant: str
    approved: bool = False
    purpose: str = ""

def evaluate(req: Request) -> dict:
    if not req.tenant_id or not req.actor_id or not req.purpose:
        return {"allow": False, "reason": "missing_context"}
    if req.tenant_id != req.resource_tenant:
        return {"allow": False, "reason": "tenant_boundary"}
    if req.action not in ALLOWED_ROLES.get(req.role, set()):
        return {"allow": False, "reason": "insufficient_role"}
    if req.action in SENSITIVE and not req.approved:
        return {"allow": False, "reason": "human_approval_required"}
    return {"allow": True, "reason": "policy_pass"}

def audit_record(req: Request, decision: dict) -> dict:
    """Exclude customer content and direct identifiers from the audit payload."""
    actor_hash = sha256(req.actor_id.encode()).hexdigest()[:16]
    payload = {"tenant": req.tenant_id, "actor_hash": actor_hash,
               "action": req.action, "decision": decision["reason"]}
    payload["digest"] = sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
    return payload

if __name__ == "__main__":
    request = Request("tenant-a", "user-42", "operator", "create_ticket", "tenant-a", purpose="support")
    print(json.dumps({"decision": evaluate(request), "audit": audit_record(request, evaluate(request))}, indent=2))
