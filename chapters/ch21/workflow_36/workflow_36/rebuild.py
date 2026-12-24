from pathlib import Path
import json
p=Path(__file__).parent
wf=p/'W36_Automated_RFQ_Processing_and_Quotation_Comparison.json'
d=json.loads(wf.read_text())
for i,f in enumerate(['fixture.json', 'authorize.js', 'compare.js', 'render.js'],1):
 src=(p/f).read_text()
 d["nodes"][i]["parameters"]["jsCode"]="return [{json:"+json.dumps(json.loads(src),indent=2)+"}];" if f.endswith(".json") else (p/"common.js").read_text()+"\n"+src
d["active"]=False
wf.write_text(json.dumps(d,indent=2)+"\n")
