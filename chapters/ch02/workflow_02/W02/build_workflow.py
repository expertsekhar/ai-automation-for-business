from pathlib import Path
import json,uuid
r=Path(__file__).parent
def source(name): return (r/name).read_text()
def js_data(name,filename): return f"const {name} = {json.dumps(json.loads(source(filename)),indent=2)};\n"
steps=[
 ("Manual Trigger","manualTrigger",{},1),
 ("Seed Shared Inbox","code",{"jsCode":js_data("rows","inbox.json")+"return rows.map(json=>({json}));\n"},2),
 ("Validate and Compute SLA","code",{"jsCode":source("prepare.js")},2),
 ("Train Classifier and Propose Queue","code",{"jsCode":js_data("TRAINING_DATA","training.json")+source("model.js")},2),
 ("Summarize Queue and SLA","code",{"jsCode":source("summary.js")},2)
]
nodes=[{"parameters":p,"id":str(uuid.uuid5(uuid.NAMESPACE_URL,"W02/"+n)),
        "name":n,"type":"n8n-nodes-base."+t,"typeVersion":v,"position":[i*250,0]}
       for i,(n,t,p,v) in enumerate(steps)]
connections={a["name"]:{"main":[[{"node":b["name"],"type":"main","index":0}]]} for a,b in zip(nodes,nodes[1:])}
wf={"name":"W02 - Shared Inbox ML Routing (Offline)","nodes":nodes,
    "connections":connections,"settings":{"executionOrder":"v1"},"active":False,"pinData":{}}
(r/"W02_Shared_Inbox_ML_Routing.json").write_text(json.dumps(wf,indent=2)+"\n")
