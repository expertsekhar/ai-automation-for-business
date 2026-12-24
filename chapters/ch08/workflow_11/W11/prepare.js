const a=$input.all(),hold=reason=>[{json:{status:'HOLD',reason,write_permitted:false}}];
if(a.length!==1)return hold('expected_one_snapshot');
const x=a[0].json,r=x&&x.request;
const id=(v,p)=>typeof v==='string'&&new RegExp('^'+p+'-\\d{2,8}$').test(v);
const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&
 Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const title=v=>typeof v==='string'&&v.trim().length>0&&v.length<=200&&!/[\u0000-\u001f\u007f]/.test(v);
if(!x||x.complete!==true)return hold('incomplete_snapshot');
if(!r||!id(r.run_id,'R')||r.principal!=='EXEC-01'||!day(r.day)||r.goal!=='DAILY_BRIEF'||
 !Number.isInteger(r.max_calls)||r.max_calls<2||r.max_calls>3)return hold('invalid_request');
if(!Array.isArray(x.calendar)||!Array.isArray(x.tasks)||x.calendar.length>100||x.tasks.length>100)
 return hold('invalid_source');
const seen=new Set(),calendar=[],tasks=[];
for(const e of x.calendar){
 if(!e||!id(e.id,'EV')||!id(e.owner,'EXEC')||!day(e.day)||(typeof e.start!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.start))||!title(e.title))return hold('invalid_calendar');
 if(seen.has(e.id))return hold('duplicate_source_id');seen.add(e.id);
 if(e.owner===r.principal&&e.day===r.day)calendar.push({id:e.id,start:e.start,title:e.title});
}
for(const t of x.tasks){
 if(!t||!id(t.id,'T')||!id(t.owner,'EXEC')||!day(t.due)||!['OPEN','DONE'].includes(t.status)||!title(t.title))return hold('invalid_task');
 if(seen.has(t.id))return hold('duplicate_source_id');seen.add(t.id);
 if(t.owner===r.principal&&t.status==='OPEN'&&t.due<=r.day)tasks.push({id:t.id,due:t.due,title:t.title});
}
calendar.sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
tasks.sort((a,b)=>a.due.localeCompare(b.due)||a.id.localeCompare(b.id));
return [{json:{status:'PREPARED',request:{run_id:r.run_id,day:r.day,max_calls:r.max_calls,goal:r.goal},calendar,tasks,
 mock_plan:x.mock_plan,mock_approval:x.mock_approval,write_permitted:false}}];
