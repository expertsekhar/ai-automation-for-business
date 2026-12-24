const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const wf=JSON.parse(fs.readFileSync(path.join(__dirname,'W02_Shared_Inbox_ML_Routing.json'),'utf8'));
const train=JSON.parse(fs.readFileSync(path.join(__dirname,'training.json'),'utf8'));
const test=JSON.parse(fs.readFileSync(path.join(__dirname,'inbox.json'),'utf8'));
const code=(name,items)=>new Function('$input',
  wf.nodes.find(n=>n.name===name).parameters.jsCode)({all:()=>items});
const run=rows=>code('Train Classifier and Propose Queue',
  code('Validate and Compute SLA',rows.map(json=>({json})))).map(x=>x.json);
const cases=code('Seed Shared Inbox',[{json:{}}]).map(x=>x.json);
assert.deepEqual(cases,test);
assert.equal(train.length,24);
for (const k of ['SALES','FINANCE','SERVICE','PROCUREMENT'])
  assert.equal(train.filter(t=>t.label===k).length,6);
assert.ok(!cases.some(r=>train.some(t=>r.text===t.text)));
const actual=run(cases);
const expect=[
 ['SALES','model_proposal','OVERDUE'],
 ['FINANCE','model_proposal','ON_TIME'],
 ['SERVICE','model_proposal','DUE_SOON'],
 ['PROCUREMENT','model_proposal','ON_TIME'],
 ['REVIEW','weak_or_close_score','ON_TIME'],
 ['REVIEW','insufficient_evidence','ON_TIME'],
 ['REVIEW','risk_signal','OVERDUE'],
 ['REVIEW','invalid_text','ON_TIME'],
 ['DUPLICATE','duplicate_event','NOT_EVALUATED'],
 ['REVIEW','invalid_time','NOT_EVALUATED'],
 ['SALES','model_proposal','DUE_SOON'],
 ['REVIEW','weak_or_close_score','ON_TIME'],
 ['REVIEW','invalid_priority','NOT_EVALUATED'],
 ['REVIEW','id_conflict','DUE_SOON']
];
assert.deepEqual(actual.map(x=>[x.route,x.reason,x.sla]),expect);
assert.equal(actual[0].due_at,'2027-01-15T12:00:00.000Z');
assert.equal(actual[2].due_at,'2027-01-15T12:15:00.000Z');
assert.equal(actual[10].thread,'T001');
assert.equal(actual[10].id,'M010');
assert.equal(actual[8].due_at,null);
assert.ok(actual.every(x=>!('text' in x)));
assert.ok(actual.every(x=>x.score===null || (x.score>=0 && x.score<=1)));
const summary=code('Summarize Queue and SLA',actual.map(json=>({json})))[0].json;
assert.equal(summary.total,14);assert.equal(summary.proposals,5);
assert.deepEqual(summary.queues,{SALES:2,FINANCE:1,SERVICE:1,PROCUREMENT:1,REVIEW:8,DUPLICATE:1});
assert.deepEqual(summary.sla,{OVERDUE:2,DUE_SOON:3,ON_TIME:6,NOT_EVALUATED:3});
const base={id:'M101',thread:'T101',received_at:'2027-01-15T11:00:00.000Z',priority:'NORMAL',text:'product demo quotation'};
const edges=[
 [{id:'M102',received_at:'2027-01-15T08:00:00.000Z'},'SALES','model_proposal','OVERDUE'],
 [{id:'M103',received_at:'2027-01-15T08:00:00.001Z'},'SALES','model_proposal','DUE_SOON'],
 [{id:'M104',received_at:'2027-01-15T08:30:00.001Z'},'SALES','model_proposal','ON_TIME'],
 [{id:'M105',text:'demo demo demo'},'REVIEW','insufficient_evidence','ON_TIME'],
 [{id:'M106',text:'vendor invoice'},'REVIEW','weak_or_close_score','ON_TIME'],
 [{id:'M107',priority:'constructor'},'REVIEW','invalid_priority','NOT_EVALUATED'],
 [{id:'M108',received_at:'2027-01-15'},'REVIEW','invalid_time','NOT_EVALUATED'],
 [{id:'M109',text:'a'.repeat(1001)},'REVIEW','invalid_text','ON_TIME'],
 [{id:'M110',text:'Please share password'},'REVIEW','risk_signal','ON_TIME'],
 [{id:'wrong'},'REVIEW','invalid_identity','NOT_EVALUATED'],
 [{id:'M112',thread:'bad'},'REVIEW','invalid_identity','NOT_EVALUATED'],
 [{id:'M113',priority:['URGENT']},'REVIEW','invalid_priority','NOT_EVALUATED'],
 [{id:'M114',text:null},'REVIEW','invalid_text','ON_TIME'],
 [{id:'M115',received_at:'2027-01-15T12:00:00.001Z'},'REVIEW','invalid_time','NOT_EVALUATED']
];
for (const [change,route,reason,sla] of edges) {
  const d=run([{...base,...change}])[0];
  assert.deepEqual([d.route,d.reason,d.sla],[route,reason,sla],JSON.stringify(change));
}
const dup=run([base,base,{...base,text:'supplier vendor purchase requisition'}]);
assert.deepEqual(dup.map(x=>[x.route,x.reason]),[
  ['SALES','model_proposal'],['DUPLICATE','duplicate_event'],['REVIEW','id_conflict']]);
assert.equal(wf.active,false);assert.equal(wf.nodes.length,5);
for (let i=0;i<wf.nodes.length-1;i++)
  assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
console.log(JSON.stringify(summary,null,2));
console.log('PASS: 14 fixture rows; 14 additional edge cases; separate duplicate/conflict sequence, summary, graph and privacy-output assertions.');
