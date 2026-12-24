"""Offline, review-only automation reliability demonstration."""
from dataclasses import dataclass, field

@dataclass
class Gate:
    daily_budget: float
    spent: float = 0.0
    processed: set = field(default_factory=set)
    audit: list = field(default_factory=list)

    def run(self, tenant: str, event: str, cost: float, fail_transient: int = 0, max_attempts: int = 3):
        if not tenant or not event or cost < 0 or max_attempts < 1:
            self.audit.append({"status": "invalid"})
            return "invalid"
        key = (tenant, event, "draft-followup")
        if key in self.processed:
            self.audit.append({"status": "duplicate_skipped"})
            return "duplicate_skipped"
        if self.spent + cost > self.daily_budget:
            self.audit.append({"status": "budget_blocked"})
            return "budget_blocked"
        for attempt in range(1, max_attempts + 1):
            if attempt <= fail_transient:
                continue
            self.processed.add(key)
            self.spent += cost
            self.audit.append({"status": "review_required", "tenant": tenant, "event": event, "attempts": attempt})
            return "review_required"
        self.audit.append({"status": "retry_exhausted", "tenant": tenant, "event": event, "attempts": max_attempts})
        return "retry_exhausted"
