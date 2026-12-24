const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W03_Resilient_Purchase_Request_Draft.json','utf8'));
const nodes=wf.nodes.slice(1);
function execute(node, items) {
 const code=node.parameters.jsCode;
 const output=vm.runInNewContext('(function(){'+code+'\n})()',{$input:{all:()=>items}}, {timeout:2000});
 return JSON.parse(JSON.stringify(output));
}
function runInputs(rows){
 const a=execute(nodes[1],rows.map(json=>({json})));
 const b=execute(nodes[2],a);
 const c=execute(nodes[3],b);
 return execute(nodes[4],c)[0].json;
}
const seeded=execute(nodes[0],[]);
const out=runInputs(seeded.map(i=>i.json));
const expected=[
 ['DRAFT_REVIEW','mock',1,'human_source_verification_required',50000],
 ['DRAFT_REVIEW','mock',2,'human_source_verification_required',16000],
 ['DRAFT_REVIEW','template',2,'human_source_verification_required',15000],
 ['REVIEW','template',2,'fallback_no_match'],
 ['REVIEW','mock',1,'provider_refusal'],
 ['REVIEW','mock',1,'schema_keys'],
 ['REVIEW','mock',1,'invalid_reference'],
 ['REVIEW','mock',1,'invalid_amount'],
 ['REVIEW','mock',1,'total_limit'],
 ['REVIEW','mock',1,'provider_auth'],
 ['REVIEW','none',0,'invalid_input'],
 ['DUPLICATE','none',0,'batch_replay'],
 ['REVIEW','none',0,'identity_conflict'],
 ['REVIEW','none',0,'identity_conflict'],
 ['DRAFT_REVIEW','template',2,'human_source_verification_required',15000]
];
assert.deepEqual(out.counts,{DRAFT_REVIEW:4,REVIEW:10,DUPLICATE:1});
assert.deepEqual(out.providers,{mock:8,template:3,none:4});
assert.equal(out.simulated_provider_attempts,15);
assert.equal(out.external_requests,0);
assert.equal(out.external_writes,0);
for(const [i,r] of out.rows.entries()){
 const actual=[r.status,r.provider,r.attempts,r.reason];
 if(r.draft) actual.push(r.draft.total_minor);
 assert.deepEqual(actual,expected[i]);
 assert.ok(!Object.hasOwn(r,'text')&&!Object.hasOwn(r,'candidate'));
 assert.equal(r.contract,'purchase-draft-v1');
 console.log('PASS fixture '+r.row+': '+r.status+' / '+r.reason);
}
const base={request_id:'PR-001',sku:'PAPER-A4',quantity:1,unit_price_minor:100,currency:'INR'};
const edges=[
 [null,'schema_keys'],[[], 'schema_keys'],[{...base,extra:true},'schema_keys'],
 [{...base,request_id:'wrong'},'invalid_reference'],[{...base,sku:'UNLISTED'},'invalid_reference'],
 [{...base,currency:'EUR'},'invalid_reference'],[{...base,quantity:'1'},'invalid_amount'],
 [{...base,quantity:0},'invalid_amount'],[{...base,unit_price_minor:0},'invalid_amount'],
 [{...base,quantity:1001},'invalid_amount'],[{...base,unit_price_minor:10000001},'invalid_amount'],
 [{...base,unit_price_minor:50001,quantity:1000},'total_limit'],
 [{...base,unit_price_minor:50000,quantity:1000},'human_source_verification_required']
];
for(const [candidate,reason] of edges){
 const item={row:1,event_id:'E001',provider:'mock',attempts:1,state:'CANDIDATE',candidate};
 const r=execute(nodes[3],[{json:item}])[0].json;
 assert.equal(r.reason,reason);
 assert.equal(r.status,reason==='human_source_verification_required'?'DRAFT_REVIEW':'REVIEW');
 console.log('PASS contract edge: '+reason);
}
for(const [rows,reason] of [
 [[{event_id:'bad',text:'hello'}],'invalid_input'],
 [[{event_id:'E099',text:'x'.repeat(1001)}],'invalid_input'],
 [[{event_id:'E099',text:'valid'}],'provider_unavailable'],
 [[{event_id:'E003',text:'REQ=PR-003; SKU=PEN-BLUE; QTY=1; UNIT_MINOR=1500; CURRENCY=INR\n'}],'fallback_no_match'],
 [[{event_id:'E003',text:'REQ=PR-003; SKU=PEN-BLUE; QTY=0; UNIT_MINOR=1500; CURRENCY=INR'}],'fallback_no_match'],
 [[{event_id:'E001',text:'test'},{event_id:'E001',text:null}],'identity_conflict']
]){
 const rs=runInputs(rows).rows;assert.ok(rs.every(r=>r.reason===reason));
 console.log('PASS pipeline edge: '+reason);
}
assert.equal(wf.active,false);
assert.equal(wf.nodes.length,6);
assert.equal(Object.keys(wf.connections).length,5);
for(let i=0;i<5;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.ok(wf.nodes.every(n=>!n.credentials));
console.log('PASS graph, totals and sanitized output');
console.log(JSON.stringify({input_rows:out.input_rows,counts:out.counts,providers:out.providers,simulated_provider_attempts:out.simulated_provider_attempts,external_requests:out.external_requests,external_writes:out.external_writes},null,2));
console.log('All 15 fixtures + 19 edge checks passed; no live n8n engine or AI provider tested.');
