const x=$input.all()[0].json;
if(x.status!=='PREPARED')return [{json:x}];
const hold=reason=>[{json:{status:'HOLD',reason,write_permitted:false}}];
const plan=x.mock_plan,r=x.request;
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&JSON.stringify(Object.keys(o).sort())===JSON.stringify([...keys].sort());
if(!Array.isArray(plan)||plan.length<2||plan.length>r.max_calls)return hold('call_budget');
const names=new Set(),ids=new Set();
// Validate the whole proposed plan before dispatching any simulated call.
for(const c of plan){
 if(!exact(c,['call_id','tool','args'])||typeof c.call_id!=='string'||!/^C-\d{3,8}$/.test(c.call_id))return hold('invalid_call');
 if(ids.has(c.call_id)||names.has(c.tool))return hold('duplicate_call');ids.add(c.call_id);names.add(c.tool);
 if(!['list_calendar','list_due_tasks','propose_followup'].includes(c.tool))return hold('tool_not_allowed');
 if(c.tool==='propose_followup'){
  if(!exact(c.args,['task_id'])||typeof c.args.task_id!=='string')return hold('invalid_args');
  if(!x.tasks.some(t=>t.id===c.args.task_id))return hold('out_of_scope_task');
 }else if(!exact(c.args,['day'])||c.args.day!==r.day)return hold('invalid_args');
}
if(plan[0].tool!=='list_calendar'||plan[1].tool!=='list_due_tasks'||
 (plan.length===3&&plan[2].tool!=='propose_followup'))return hold('incorrect_plan_order');
const trace=[],observations={},proposal=null;
let p=proposal;
for(const c of plan){
 if(c.tool==='list_calendar'){observations.calendar=x.calendar;trace.push({call_id:c.call_id,tool:c.tool,status:'OBSERVED',count:x.calendar.length});}
 else if(c.tool==='list_due_tasks'){observations.tasks=x.tasks;trace.push({call_id:c.call_id,tool:c.tool,status:'OBSERVED',count:x.tasks.length});}
 else {p={run_id:r.run_id,call_id:c.call_id,task_id:c.args.task_id,action:'FOLLOWUP_DRAFT_ONLY'};trace.push({call_id:c.call_id,tool:c.tool,status:'PROPOSED'});}
}
return [{json:{status:'OBSERVED',request:r,observations,trace,proposal:p,mock_approval:x.mock_approval,write_permitted:false}}];
