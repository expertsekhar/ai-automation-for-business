from pathlib import Path
import json
p=Path(__file__).parent
wf=p/'W15_Multi_Agent_Market_Research.json'
d=json.loads(wf.read_text())
for i,f in enumerate(['fixture.json', 'intake.js', 'demand.js', 'competitor.js', 'risk.js', 'review.js'],1):
 src=(p/f).read_text()
 d["nodes"][i]["parameters"]["jsCode"]="return [{json:"+json.dumps(json.loads(src),indent=2)+"}];" if f.endswith(".json") else (p/"common.js").read_text()+"\n"+src
d["active"]=False
wf.write_text(json.dumps(d,indent=2)+"\n")
