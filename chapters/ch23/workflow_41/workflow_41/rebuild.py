from pathlib import Path
import json
p=Path(__file__).parent
wf=p/'W41_Automated_Support_Ticket_Classification_and_Routing.json'
d=json.loads(wf.read_text())
for i,f in enumerate(['fixture.json', 'authorize.js', 'classify.js', 'render.js'],1):
 src=(p/f).read_text()
 d["nodes"][i]["parameters"]["jsCode"]="return [{json:"+json.dumps(json.loads(src),indent=2)+"}];" if f.endswith(".json") else (p/"common.js").read_text()+"\n"+src
d["active"]=False
wf.write_text(json.dumps(d,indent=2)+"\n")
