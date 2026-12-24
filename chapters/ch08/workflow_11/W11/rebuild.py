from pathlib import Path
import json
r=Path(__file__).parent
p=r/'W11_Personal_Executive_Assistant.json'
d=json.loads(p.read_text())
for i,src in enumerate(['fixture.json', 'prepare.js', 'dispatch.js', 'brief.js'],1):
 js=(r/src).read_text()
 if src=='fixture.json':js='return [{json:'+json.dumps(json.loads(js),indent=2)+'}];'
 d['nodes'][i]['parameters']['jsCode']=js
d['active']=False
p.write_text(json.dumps(d,indent=2)+'\n')
