"""Refresh embedded source and snapshot after edits. Use only local fixtures."""
import json
from pathlib import Path
r=Path(__file__).parent
p=r/'W04_Scheduled_Business_Reporting.json'
wf=json.loads(p.read_text())
source={'Seed Fixed Snapshot':'const snapshot = '+json.dumps(json.loads((r/'fixture.json').read_text()),indent=2)+';\nreturn [{json:snapshot}];',
        'Validate and Aggregate':(r/'aggregate.js').read_text(),
        'Create Review Draft':(r/'draft.js').read_text()}
for n in wf['nodes']:
    if n['name'] in source:n['parameters']['jsCode']=source[n['name']]
wf['active']=False
p.write_text(json.dumps(wf,indent=2)+'\n')
