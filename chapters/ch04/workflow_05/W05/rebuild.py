"""Refresh the embedded sources from the same manual and webhook contract."""
import json
from pathlib import Path
r=Path(__file__).parent
intake=(r/'intake.js').read_text()
seed='const bodies='+json.dumps(json.loads((r/'fixtures.json').read_text()),indent=2)+';\nreturn bodies.map(body=>({json:{body}}));'
for name in ['W05_Webhook_Customer_Enquiry.json','W05_Manual_Fixture_Test.json']:
    p=r/name; wf=json.loads(p.read_text())
    for n in wf['nodes']:
        if n['name']=='Validate and Route': n['parameters']['jsCode']=intake
        elif n['name']=='Seed Synthetic Enquiries':n['parameters']['jsCode']=seed
    wf['active']=False
    p.write_text(json.dumps(wf,indent=2)+'\n')
