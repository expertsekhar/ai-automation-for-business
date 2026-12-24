from pathlib import Path
import json, uuid
root = Path(__file__).parent
records = json.loads((root / "enquiries.json").read_text())
seed = "const rows = " + json.dumps(records, indent=2) + ";\nreturn rows.map(json => ({json}));\n"
nodes = []
for i, (name, typ, params, ver) in enumerate([
    ("Manual Trigger", "manualTrigger", {}, 1),
    ("Seed Synthetic Enquiries", "code", {"jsCode": seed}, 2),
    ("Classify and Guard", "code", {"jsCode": (root / "classify.js").read_text()}, 2),
    ("Summarize Decisions", "code", {"jsCode": (root / "summary.js").read_text()}, 2)
]):
    nodes.append(dict(parameters=params, id=str(uuid.uuid5(uuid.NAMESPACE_URL, "W01/"+name)), name=name,
                      type="n8n-nodes-base."+typ, typeVersion=ver, position=[240*i, 0]))
connections = {}
for a,b in zip(nodes,nodes[1:]):
    connections[a["name"]] = {"main":[[{"node":b["name"],"type":"main","index":0}]]}
wf = {"name":"W01 - Business Enquiry Triage (Offline Baseline)", "nodes":nodes,
      "connections":connections,"settings":{"executionOrder":"v1"},"active":False,"pinData":{}}
(root / "W01_Business_Enquiry_Triage.json").write_text(json.dumps(wf,indent=2)+"\n")
