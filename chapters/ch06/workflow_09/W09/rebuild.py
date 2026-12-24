from pathlib import Path
import json
r=Path(__file__).parent
p=r/'W09_Failed_Transaction_Recovery.json'
d=json.loads(p.read_text())
for i,src in enumerate(['fixture.json', 'classify.js', 'retry.js', 'summarize.js'],1):
 js=(r/src).read_text()
 if src=='fixture.json':js='return [{json:'+json.dumps(json.loads(js),indent=2)+'}];'
 d['nodes'][i]['parameters']['jsCode']=js
d['active']=False
p.write_text(json.dumps(d,indent=2)+'\n')
