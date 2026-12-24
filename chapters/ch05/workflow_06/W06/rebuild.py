import json
from pathlib import Path
r=Path(__file__).parent
p=r/'W06_Automatic_CRM_Contact_Synchronization.json'
d=json.loads(p.read_text())
d['nodes'][1]['parameters']['jsCode']='return [{json:'+json.dumps(json.loads((r/'fixture.json').read_text()),indent=2)+'}];'
for i,src in [(2,'validate_pages.js'),(3,'plan.js')]:
 d['nodes'][i]['parameters']['jsCode']=(r/src).read_text()
d['active']=False
p.write_text(json.dumps(d,indent=2)+'\n')
