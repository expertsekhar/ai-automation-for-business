from pathlib import Path
import json
r=Path(__file__).parent
p=r/'W12_Meeting_Preparation_Briefing_Agent.json'
d=json.loads(p.read_text())
for i,src in enumerate(['fixture.json', 'scope.js', 'validate.js', 'brief.js'],1):
 js=(r/src).read_text()
 if src=='fixture.json':js='return [{json:'+json.dumps(json.loads(js),indent=2)+'}];'
 d['nodes'][i]['parameters']['jsCode']=js
d['active']=False
p.write_text(json.dumps(d,indent=2)+'\n')
