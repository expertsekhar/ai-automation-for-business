const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W11_Personal_Executive_Assistant.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const exec=(i,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[i].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
assert.equal(wf.active,false);assert.equal(wf.nodes.length,5);
for(let i=0;i<4;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const run=f=>exec(4,exec(3,exec(2,[{json:f}])))[0].json;
let count=0;const check=(name,fn)=>{fn();count++;console.log('PASS '+name)};
const base=run(fixture),mutate=fn=>{const f=structuredClone(fixture);fn(f);return run(f)};
check('baseline scoped brief and pending review',()=>{
 assert.deepEqual(base.summary,{meetings:2,open_due_tasks:2,overdue:1,simulated_calls:3});
 assert.deepEqual(base.calendar.map(e=>e.id),['EV-001','EV-002']);
 assert.deepEqual(base.due_tasks.map(e=>e.id),['T-002','T-001']);
 assert.equal(base.review,'PENDING_REVIEW');assert.equal(base.write_permitted,false);
 assert.deepEqual(base.proposal,{run_id:'R-011',call_id:'C-003',task_id:'T-002',action:'FOLLOWUP_DRAFT_ONLY'});
});
check('simulated approval no effect',()=>{const r=mutate(f=>f.mock_approval.decision='APPROVE');assert.equal(r.review,'SIMULATED_APPROVAL_ONLY');assert.equal(r.write_permitted,false);});
check('simulated denial no effect',()=>{const r=mutate(f=>f.mock_approval.decision='DENY');assert.equal(r.review,'DENIED');assert.equal(r.write_permitted,false);});
for(const [name,fn] of [
 ['approval run mismatch',f=>f.mock_approval.run_id='R-012'],
 ['approval call mismatch',f=>f.mock_approval.call_id='C-002'],
 ['approval task mismatch',f=>f.mock_approval.task_id='T-001'],
 ['invalid decision',f=>f.mock_approval.decision='SEND'],
 ['missing approval',f=>f.mock_approval=null],
 ['extra approval property',f=>f.mock_approval.authorized=true]
])check(name,()=>{let r=mutate(fn);assert.equal(r.review,'INVALID_REVIEW');assert.equal(r.write_permitted,false);});
for(const [name,fn,reason] of [
 ['incomplete',f=>f.complete=false,'incomplete_snapshot'],
 ['unknown principal',f=>f.request.principal='EXEC-02','invalid_request'],
 ['invalid date',f=>f.request.day='2027-02-30','invalid_request'],
 ['invalid goal',f=>f.request.goal='SEND','invalid_request'],
 ['invalid budget',f=>f.request.max_calls=4,'invalid_request'],
 ['invalid source collection',f=>f.calendar=null,'invalid_source'],
 ['invalid time',f=>f.calendar[0].start='25:00','invalid_calendar'],
 ['array time',f=>f.calendar[0].start=['09:00'],'invalid_calendar'],
 ['duplicate event',f=>f.calendar.push(f.calendar[0]),'duplicate_source_id'],
 ['duplicate task',f=>f.tasks.push(f.tasks[0]),'duplicate_source_id'],
 ['invalid task state',f=>f.tasks[0].status='UNKNOWN','invalid_task'],
 ['exceeded call budget',f=>f.request.max_calls=2,'call_budget'],
 ['empty plan',f=>f.mock_plan=[],'call_budget'],
 ['extra call parameter',f=>f.mock_plan[0].tenant='other','invalid_call'],
 ['duplicate call ID',f=>f.mock_plan[1].call_id='C-001','duplicate_call'],
 ['unknown tool',f=>f.mock_plan[2].tool='send_email','tool_not_allowed'],
 ['wrong day',f=>f.mock_plan[0].args.day='2027-01-13','invalid_args'],
 ['extra scope parameter',f=>f.mock_plan[0].args.owner='EXEC-02','invalid_args'],
 ['foreign task',f=>f.mock_plan[2].args.task_id='T-004','out_of_scope_task'],
 ['completed task',f=>f.mock_plan[2].args.task_id='T-003','out_of_scope_task'],
 ['wrong plan order',f=>f.mock_plan.reverse(),'incorrect_plan_order'],
 ['duplicate tool',f=>f.mock_plan[1].tool='list_calendar','duplicate_call']
])check(name,()=>assert.deepEqual(mutate(fn),{status:'HOLD',reason,write_permitted:false}));
check('read-only two-call plan',()=>{const r=mutate(f=>f.mock_plan.pop());assert.equal(r.review,'NOT_REQUESTED');assert.equal(r.proposal,null);assert.equal(r.summary.simulated_calls,2);});
check('empty authorized sources',()=>{const r=mutate(f=>{f.calendar=[];f.tasks=[];f.mock_plan.pop()});assert.equal(r.summary.meetings,0);assert.equal(r.summary.open_due_tasks,0)});
check('source ordering independent',()=>assert.deepEqual(mutate(f=>{f.calendar.reverse();f.tasks.reverse()}),base));
check('deterministic replay',()=>assert.deepEqual(run(fixture),base));
console.log(count+' scenarios passed. Mocked n8n Code nodes only; no LLM, calendar, task service or actual approval/dispatch.');
