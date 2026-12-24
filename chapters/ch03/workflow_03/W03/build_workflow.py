from pathlib import Path
import json,uuid
r=Path(__file__).parent
def src(name): return (r/name).read_text()
def data(name,filename):
    return f"const {name} = {json.dumps(json.loads(src(filename)),indent=2)};\n"
steps=[
 ("Manual Trigger","manualTrigger",{},1),
 ("Seed Purchase Requests","code",{"jsCode":data("rows","requests.json")+"return rows.map(json=>({json}));\n"},2),
 ("Validate Event Identity","code",{"jsCode":src("prepare.js")},2),
 ("Provider Adapter and Fallback","code",{"jsCode":data("SCENARIOS","scenarios.json")+src("adapter.js")},2),
 ("Validate Purchase Draft","code",{"jsCode":src("validate.js")},2),
 ("Summarize Audit","code",{"jsCode":src("summary.js")},2)
]
nodes=[{"parameters":p,"id":str(uuid.uuid5(uuid.NAMESPACE_URL,"W03/"+n)),
    "name":n,"type":"n8n-nodes-base."+t,"typeVersion":v,"position":[i*260,0]}
    for i,(n,t,p,v) in enumerate(steps)]
connections={a["name"]:{"main":[[{"node":b["name"],"type":"main","index":0}]]}
    for a,b in zip(nodes,nodes[1:])}
wf={"name":"W03 - Resilient Purchase Request Draft (Offline)",
    "nodes":nodes,"connections":connections,"settings":{"executionOrder":"v1"},
    "active":False,"pinData":{}}
(r/"W03_Resilient_Purchase_Request_Draft.json").write_text(json.dumps(wf,indent=2)+"\n")
