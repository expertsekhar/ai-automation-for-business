const x=$input.all()[0].json;
if(x.status!=='OBSERVED')return [{json:x}];
const p=x.proposal,a=x.mock_approval;
let review='NOT_REQUESTED';
if(p){
 const valid=a&&['PENDING','APPROVE','DENY'].includes(a.decision)&&
 a.run_id===p.run_id&&a.call_id===p.call_id&&a.task_id===p.task_id&&
 Object.keys(a).sort().join(',')==='call_id,decision,run_id,task_id';
 review=!valid?'INVALID_REVIEW':a.decision==='PENDING'?'PENDING_REVIEW':
  a.decision==='DENY'?'DENIED':'SIMULATED_APPROVAL_ONLY';
}
const upcoming=x.observations.calendar, due=x.observations.tasks;
return [{json:{status:'BRIEF_PREVIEW',run_id:x.request.run_id,day:x.request.day,calendar:upcoming,due_tasks:due,
 summary:{meetings:upcoming.length,open_due_tasks:due.length,overdue:due.filter(t=>t.due<x.request.day).length,simulated_calls:x.trace.length},
 trace:x.trace,proposal:p,review,write_permitted:false}}];
