'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const wf=JSON.parse(fs.readFileSync(path.join(__dirname,'W16_Multi_Agent_Business_Proposal.json')));
const code=wf.nodes.slice(1).map(n=>new Function('$input',n.parameters.jsCode));
function run(mutate=()=>{},beforeReview=()=>{}){
 let s=code[0]()[0].json;mutate(s);
 for(let i=1;i<code.length;i++){
  if(i===code.length-1)beforeReview(s);
  s=code[i]({first:()=>({json:s})})[0].json;
 }
 assert.equal(s.send_permitted,false);return s;
}
let count=0;function test(name,fn){fn();count++;console.log('PASS '+name);}
function hold(name,mut,expected,after){test(name,()=>{let s=run(mut,after);assert.equal(s.status,'HOLD');assert.equal(s.hold,expected);assert.equal(s.proposal,undefined);});}
const base=run();
test('inactive manual graph',()=>{assert.equal(wf.active,false);assert.equal(wf.nodes[0].type,'n8n-nodes-base.manualTrigger');assert.equal(Object.keys(wf.connections).length,wf.nodes.length-1);});
test('baseline ready for human review',()=>assert.equal(base.status,'READY_FOR_HUMAN_REVIEW'));
test('delivery 25 days',()=>assert.equal(base.proposal.schedule_days,25));
test('subtotal INR 160000',()=>assert.equal(base.proposal.subtotal_minor,16000000));
test('technical cites approved catalog',()=>assert.deepEqual(base.technical.lines.map(x=>x.citation),['SVC-D1','SVC-A1']));
test('commercial cites approved prices',()=>assert.deepEqual(base.commercial.lines.map(x=>x.citation),['PRICE-D1','PRICE-A1']));
test('budget trace',()=>{assert.equal(base.used,6);assert.deepEqual(base.trace.map(x=>x.used),[3,5,6]);});
test('replay identical',()=>assert.deepEqual(run(),base));
test('inclusive cap boundaries',()=>assert.equal(run(s=>{s.request.max_total_minor=16000000;s.request.max_delivery_days=25;}).status,'READY_FOR_HUMAN_REVIEW'));
hold('budget blocks first worker',s=>s.request.budget_units=2,'budget_exhausted');
hold('budget blocks second worker',s=>s.request.budget_units=4,'budget_exhausted');
hold('budget blocks reviewer',s=>s.request.budget_units=5,'budget_exhausted');
hold('empty scope',s=>s.request.lines=[],'invalid_request_or_reference');
hold('zero quantity',s=>s.request.lines[0].qty=0,'invalid_request_or_reference');
hold('fractional quantity',s=>s.request.lines[0].qty=1.5,'invalid_request_or_reference');
hold('duplicate SKU',s=>s.request.lines[0].sku='AUTO','invalid_request_or_reference');
hold('missing reference',s=>s.request.lines[0].sku='NOPE','catalog_missing_or_ambiguous:NOPE');
hold('draft catalog excluded',s=>s.catalog[1].status='DRAFT','catalog_missing_or_ambiguous:AUTO');
hold('catalog ambiguous',s=>s.catalog[2].status='APPROVED','catalog_missing_or_ambiguous:AUTO');
hold('foreign catalog excluded',s=>s.catalog[1].tenant='OTHER','catalog_missing_or_ambiguous:AUTO');
hold('draft price excluded',s=>s.prices[1].status='DRAFT','price_missing_or_ambiguous:AUTO');
hold('price ambiguous',s=>s.prices[2].status='APPROVED','price_missing_or_ambiguous:AUTO');
hold('currency mismatch',s=>s.request.currency='USD','price_missing_or_ambiguous:DISC');
hold('negative price',s=>s.prices[1].unit_minor=-100,'price_missing_or_ambiguous:AUTO');
hold('price overflow',s=>s.prices[1].unit_minor=Number.MAX_SAFE_INTEGER,'price_overflow');
hold('delivery cap',s=>s.request.max_delivery_days=24,'delivery_cap_exceeded');
hold('commercial cap',s=>s.request.max_total_minor=15999999,'commercial_cap_exceeded');
hold('tampered scope',()=>{},'unsupported_or_mismatched_line:AUTO',s=>s.technical.lines[1].description='Unlimited automation');
hold('tampered price',()=>{},'unsupported_or_mismatched_line:DISC',s=>s.commercial.lines[0].unit_minor=1);
hold('tampered citation',()=>{},'unsupported_or_mismatched_line:AUTO',s=>s.commercial.lines[1].citation='PRICE-X1');
hold('tampered aggregate',()=>{},'aggregate_mismatch',s=>s.commercial.subtotal_minor=1);
hold('missing worker',()=>{},'missing_or_invalid_draft',s=>delete s.technical);
hold('changed assumption',()=>{},'missing_or_invalid_draft',s=>s.commercial.assumption='All taxes included');
console.log(count+' local scenarios passed. No live n8n, model or API calls.');
console.log(JSON.stringify(base.proposal,null,2));
