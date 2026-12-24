'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=__dirname;const wf=JSON.parse(fs.readFileSync(path.join(root,'W15_Multi_Agent_Market_Research.json')));
const code=wf.nodes.slice(1).map(n=>new Function('$input',n.parameters.jsCode));
function run(mutate=()=>{},beforeReview=()=>{}){
 let s=code[0]()[0].json;mutate(s);
 for(let i=1;i<code.length;i++){
  if(i===code.length-1)beforeReview(s);
  s=code[i]({first:()=>({json:s})})[0].json;
 }
 assert.equal(s.publication_permitted,false);
 return s;
}
let count=0;function test(name,fn){fn();count++;console.log('PASS '+name);}
function hold(name,mut,expected,after){test(name,()=>{let s=run(mut,after);assert.equal(s.status,'HOLD');assert.equal(s.hold,expected);assert.equal(s.brief,undefined);});}
const base=run();
test('inactive manual graph',()=>{assert.equal(wf.active,false);assert.equal(wf.nodes[0].type,'n8n-nodes-base.manualTrigger');assert.equal(Object.keys(wf.connections).length,wf.nodes.length-1);});
test('baseline ready for human review',()=>assert.equal(base.status,'READY_FOR_HUMAN_REVIEW'));
test('demand facts and provenance',()=>assert.deepEqual(base.results.demand,{metric:'qualified_leads',status:'SUPPORTED',value:120,citations:['D1','D2']}));
test('competitor facts and provenance',()=>assert.deepEqual(base.results.competitor,{metric:'competitor_count',status:'SUPPORTED',value:5,citations:['C1','C2']}));
test('risk facts and provenance',()=>assert.deepEqual(base.results.risk,{metric:'onboarding_days',status:'SUPPORTED',value:14,citations:['R1','R2']}));
test('budget trace',()=>{assert.equal(base.used,7);assert.deepEqual(base.trace.map(x=>x.used),[2,4,6,7]);});
test('replay identical',()=>assert.deepEqual(run(),base));
test('reorder records stable',()=>assert.deepEqual(run(s=>s.evidence.reverse()).brief,base.brief));
hold('budget below first worker',s=>s.request.budget_units=1,'budget_exhausted');
hold('budget blocks reviewer',s=>s.request.budget_units=6,'budget_exhausted');
hold('budget blocks second worker',s=>s.request.budget_units=3,'budget_exhausted');
hold('negative budget',s=>s.request.budget_units=-1,'invalid_request_or_evidence');
hold('bad date',s=>s.request.as_of='2027-02-30','invalid_request_or_evidence');
hold('duplicate citation id',s=>s.evidence[1].id='D1','invalid_request_or_evidence');
hold('missing tenant',s=>s.request.tenant='','invalid_request_or_evidence');
hold('wrong market',s=>s.request.market='Other market','insufficient_evidence:demand');
hold('unknown tenant',s=>s.request.tenant='UNRELATED','insufficient_evidence:demand');
hold('only one origin',s=>s.evidence[1].origin=s.evidence[0].origin,'insufficient_evidence:demand');
hold('demand conflict',s=>s.evidence[1].value=130,'conflicting_evidence:demand');
hold('competitor conflict',s=>s.evidence[3].value=10,'conflicting_evidence:competitor');
hold('risk conflict',s=>s.evidence[5].value=18,'conflicting_evidence:risk');
hold('draft excluded',s=>s.evidence[1].status='DRAFT','insufficient_evidence:demand');
hold('foreign excluded',s=>s.evidence[1].tenant='OTHER','insufficient_evidence:demand');
hold('stale excluded',s=>s.evidence[1].date='2026-09-01','insufficient_evidence:demand');
hold('future excluded',s=>s.evidence[1].date='2027-01-16','insufficient_evidence:demand');
hold('negative metric excluded',s=>s.evidence[1].value=-1,'insufficient_evidence:demand');
hold('tampered numeric claim',()=>{},'invalid_claim_or_citation:demand',s=>s.results.demand.value=999);
hold('tampered citation',()=>{},'invalid_claim_or_citation:demand',s=>s.results.demand.citations=['D3','D4']);
hold('missing specialist',()=>{},'missing_or_invalid_result:competitor',s=>delete s.results.competitor);
test('90-day freshness boundary',()=>{let s=run(s=>s.evidence[1].date='2026-10-17');assert.equal(s.status,'READY_FOR_HUMAN_REVIEW');});
test('91-day freshness excluded',()=>assert.equal(run(s=>s.evidence[1].date='2026-10-16').hold,'insufficient_evidence:demand'));
console.log(count+' local scenarios passed. No live n8n, model or API calls.');
console.log(JSON.stringify(base.brief,null,2));
