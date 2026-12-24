"""Optional teaching exercise: one fixed fictional course/cohort snapshot."""
import json
from pathlib import Path

def summarize(rows, tenant="ACME", course="AUTO-201", minimum=5):
    if type(minimum) is not int or minimum < 5:
        raise ValueError("minimum must be >= 5")
    if not isinstance(rows, list):
        raise ValueError("expected snapshot list")
    groups, seen = {}, set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"tenant","course","cohort","learner","status"}:
            raise ValueError("unexpected snapshot schema")
        if row["tenant"] != tenant or row["course"] != course:
            raise ValueError("unexpected scope")
        if not isinstance(row["cohort"], str) or not row["cohort"] or not isinstance(row["learner"], str) or not row["learner"]:
            raise ValueError("invalid identity")
        if row["learner"] in seen or row["status"] not in ("ASSIGNED","COMPLETED"):
            raise ValueError("duplicate learner or unsupported status")
        seen.add(row["learner"])
        a = groups.setdefault(row["cohort"], [0,0])
        a[0] += 1
        a[1] += row["status"] == "COMPLETED"
    out = []
    for cohort,(eligible,completed) in sorted(groups.items()):
        if eligible < minimum:
            out.append({"cohort":cohort,"status":"SUPPRESSED"})
        else:
            out.append({"cohort":cohort,"status":"DISPLAY","assigned":eligible,"completed":completed,"completion_percent":round(100*completed/eligible,1)})
    return out

if __name__ == "__main__":
    rows=json.loads(Path(__file__).with_name("aggregate_fixture.json").read_text())
    print(json.dumps(summarize(rows),indent=2))
