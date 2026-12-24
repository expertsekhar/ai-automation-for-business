from pathlib import Path
import json,uuid
r=Path(__file__).parent
title='W10 - Email Summarization Action Extraction and Draft (Sandbox)'
steps=[('Seed Synthetic Emails','fixture.json'),('Prepare and Screen','prepare.js'),('Validate Mock Model Output','validate.js'),('Build Review Drafts','draft.js')]
nodes=[{'parameters':{},'name':'Manual Trigger','type':'n8n-nodes-base.manualTrigger','typeVersion':1,'position':[0,0]}]
for i,(name,src) in enumerate(steps,1):
 js=(r/src).read_text()
 if src=='fixture.json':js='return [{json:'+json.dumps(json.loads(js),indent=2)+'}];'
 nodes.append({'parameters':{'jsCode':js},'name':name,'type':'n8n-nodes-base.code','typeVersion':2,'position':[i*260,0]})
for n in nodes:n['id']=str(uuid.uuid5(uuid.NAMESPACE_URL,title+'/'+n['name']))
connections={nodes[i]['name']:{'main':[[{'node':nodes[i+1]['name'],'type':'main','index':0}]]} for i in range(len(nodes)-1)}
(r/'W10_Email_Summarization_Action_Extraction_Draft.json').write_text(json.dumps({'name':title,'nodes':nodes,'connections':connections,'active':False,'settings':{'executionOrder':'v1'},'pinData':{}},indent=2)+'\n')
