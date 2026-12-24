const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W04_Scheduled_Business_Reporting.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const node=n=>wf.nodes.find(x=>x.name===n);
function exec(n,items){
 return JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+node(n).parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
}
function run(f){
 return exec('Create Review Draft',exec('Validate and Aggregate',[{json:f}]))[0].json;
}
assert.equal(wf.active,false);
assert.equal(wf.nodes.length,5);
assert.deepEqual(Object.keys(wf.connections).sort(),['Daily 08-00 IST','Manual Trigger','Seed Fixed Snapshot','Validate and Aggregate'].sort());
for(const [a,b] of [['Manual Trigger','Seed Fixed Snapshot'],['Daily 08-00 IST','Seed Fixed Snapshot'],['Seed Fixed Snapshot','Validate and Aggregate'],['Validate and Aggregate','Create Review Draft']]) assert.equal(wf.connections[a].main[0][0].node,b);
assert.equal(wf.settings.timezone,'Asia/Kolkata');
assert.equal(node('Daily 08-00 IST').parameters.rule.interval[0].expression,'0 8 * * *');
assert.deepEqual(exec('Seed Fixed Snapshot',[])[0].json,fixture);
const baseline=run(fixture);
assert.deepEqual(baseline.counts,{CONFIRMED:3,PENDING:1,CANCELLED:1});
assert.equal(baseline.confirmed_minor,355000);
assert.equal(baseline.in_window,5);
assert.equal(baseline.input_rows,8);
assert.equal(baseline.duplicates,1);
assert.equal(baseline.outside_window,2);
assert.deepEqual(baseline.regions,{EAST:{confirmed_count:2,confirmed_minor:270000},WEST:{confirmed_count:1,confirmed_minor:85000}});
assert.match(baseline.draft_text,/INR 3550\.00/);
assert.equal(baseline.send_permitted,false);
assert.equal(baseline.status,'READY_FOR_REVIEW');
console.log('PASS baseline: 8 rows; 5 in window; 1 duplicate; 2 outside; INR 3550.00');
const cases=[
 ['incomplete',f=>f.source_complete=false,'source_incomplete'],
 ['unset flag',f=>delete f.source_complete,'source_incomplete'],
 ['noncanonical timestamp',f=>f.start_utc='2027-01-13T18:30:00Z','invalid_window'],
 ['reversed',f=>f.end_utc=f.start_utc,'invalid_window'],
 ['invalid calendar date',f=>f.orders[0].created_at='2027-02-30T00:00:00.000Z','invalid_order'],
 ['bad array',f=>f.orders=null,'invalid_collection'],
 ['currency mismatch',f=>f.orders[0].currency='USD','invalid_order'],
 ['string amount',f=>f.orders[0].amount_minor='120000','invalid_order'],
 ['zero amount',f=>f.orders[0].amount_minor=0,'invalid_order'],
 ['oversized amount',f=>f.orders[0].amount_minor=1000000001,'invalid_order'],
 ['unknown region',f=>f.orders[0].region='NORTH','invalid_order'],
 ['unknown status',f=>f.orders[0].status='PAID','invalid_order'],
 ['non-string status',f=>f.orders[0].status=['CONFIRMED'],'invalid_order'],
 ['non-string region',f=>f.orders[0].region=['EAST'],'invalid_order'],
 ['bad ID',f=>f.orders[0].order_id='bad','invalid_order'],
 ['ID conflict',f=>f.orders[5].amount_minor++,'identity_conflict'],
 ['invalid outside',f=>f.orders[6].amount_minor=-1,'invalid_order']
];
for(const [name,mutate,reason] of cases){
 const f=structuredClone(fixture);mutate(f);
 const a=run(f);assert.deepEqual(a,{status:'HOLD',reason,send_permitted:false});
 console.log('PASS '+name);
}
let f=structuredClone(fixture);f.orders=[];
const empty=run(f);assert.equal(empty.status,'READY_FOR_REVIEW');assert.equal(empty.in_window,0);assert.equal(empty.confirmed_minor,0);
assert.equal(run(fixture).report_key,baseline.report_key);
assert.equal(exec('Validate and Aggregate',[])[0].json.reason,'expected_one_snapshot');
assert.equal(exec('Validate and Aggregate',[{json:fixture},{json:fixture}])[0].json.reason,'expected_one_snapshot');
console.log('PASS 4 additional checks: certified empty, stable key, zero and multiple snapshots');
console.log('22 scenarios total; graph and baseline assertions pass; live n8n scheduler not executed.');
