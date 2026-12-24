const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W09_Failed_Transaction_Recovery.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const exec=(i,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[i].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
assert.equal(wf.active,false);
for(let i=0;i<4;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const run=f=>exec(4,exec(3,exec(2,[{json:f}])))[0].json;
let count=0;
function check(name,fn){fn();count++;console.log('PASS '+name);}
const base=run(fixture);
const mutate=fn=>{let f=structuredClone(fixture);fn(f);return run(f)};
const job=(o,id)=>o.results.find(d=>d.id===id);
check('baseline summary',()=>{
 assert.deepEqual(base.summary,{transactions:8,counts:{NO_ACTION:1,RECOVERED:1,ESCALATE:4,RECONCILE:2},simulated_attempts:5});
 assert.equal(base.dispatch_permitted,false);
});
for(const [id,outcome,reason,n] of [
 ['TX-001','NO_ACTION','confirmed_success',0],['TX-002','RECOVERED','confirmed_success',2],
 ['TX-003','ESCALATE','attempt_limit',2],['TX-004','ESCALATE','permanent_failure',0],
 ['TX-005','RECONCILE','unknown_effect',0],['TX-006','ESCALATE','attempt_limit',0],
 ['TX-007','ESCALATE','not_authorized',0],['TX-008','RECONCILE','unknown_effect',1]
])check(id+' '+reason,()=>{const j=job(base,id);assert.equal(j.outcome,outcome);assert.equal(j.reason,reason);assert.equal(j.simulated_attempts.length,n);});
check('backoff schedule',()=>assert.deepEqual(job(base,'TX-002').simulated_attempts.map(a=>a.planned_delay_seconds),[2,4]));
check('empty retry script',()=>assert.equal(job(mutate(f=>f.jobs[1].script=[]),'TX-002').reason,'simulation_script_exhausted'));
check('retry returns permanent failure',()=>assert.equal(job(mutate(f=>f.jobs[1].script=['PERMANENT_NO_EFFECT']),'TX-002').reason,'permanent_failure'));
check('first retry succeeds',()=>assert.equal(job(mutate(f=>f.jobs[1].script=['CONFIRMED_SUCCESS']),'TX-002').total_attempts,2));
check('lower cap',()=>assert.equal(job(mutate(f=>f.max_attempts=1),'TX-002').simulated_attempts.length,0));
check('prior attempts beyond cap',()=>assert.equal(job(mutate(f=>f.jobs[1].attempts=10),'TX-002').simulated_attempts.length,0));
for(const [name,fn,reason] of [
 ['incomplete snapshot',f=>f.complete=false,'incomplete_snapshot'],
 ['invalid max attempts',f=>f.max_attempts=0,'invalid_policy'],
 ['unbounded max attempts',f=>f.max_attempts=6,'invalid_policy'],
 ['invalid delay',f=>f.base_delay_seconds=-1,'invalid_policy'],
 ['invalid collection',f=>f.jobs=null,'invalid_policy'],
 ['duplicate transaction',f=>f.jobs.push(f.jobs[0]),'duplicate_transaction'],
 ['invalid state',f=>f.jobs[0].state='TIMEOUT','invalid_job'],
 ['invalid attempts',f=>f.jobs[0].attempts=-1,'invalid_job'],
 ['nonstrict authorization',f=>f.jobs[0].authorized='true','invalid_job'],
 ['invalid scripted outcome',f=>f.jobs[1].script=['ERROR'],'invalid_job'],
 ['invalid id',f=>f.jobs[0].id='unknown','invalid_job']
])check(name,()=>assert.deepEqual(mutate(fn),{status:'HOLD',reason,dispatch_permitted:false}));
check('certified empty input',()=>assert.equal(mutate(f=>f.jobs=[]).summary.transactions,0));
check('reverse ordering',()=>assert.deepEqual(mutate(f=>f.jobs.reverse()),base));
check('deterministic replay',()=>assert.deepEqual(run(fixture),base));
console.log(count+' scenarios passed. Synthetic simulation only; no actual retries, waits or transactions.');
