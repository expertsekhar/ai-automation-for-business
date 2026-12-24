if(s.status!=="PENDING")return emit();
const hold=r=>{s.status="HOLD";s.reason=r;return emit();};
const r=s.request,p=s.template,a=s.approval,d=s.document_status;
const tasks=p.tasks,byId=new Map();
for(const t of tasks){
 if(!obj(t)||!id(t.id)||byId.has(t.id)||!["HR","IT","MANAGER","LND"].includes(t.owner)||!Number.isSafeInteger(t.offset_days)||t.offset_days< -30||t.offset_days>90||!Array.isArray(t.depends_on)||new Set(t.depends_on).size!==t.depends_on.length||t.depends_on.some(x=>!id(x)))return hold("invalid_task");
 byId.set(t.id,t);
}
for(const t of tasks)for(const dep of t.depends_on){
 if(!byId.has(dep)||dep===t.id||byId.get(dep).offset_days>t.offset_days)return hold("invalid_dependency");
}
const pending=new Map(byId),ordered=[];
while(pending.size){
 const ready=[...pending.values()].filter(t=>t.depends_on.every(d=>!pending.has(d))).sort((a,b)=>a.offset_days-b.offset_days||a.id.localeCompare(b.id));
 if(!ready.length)return hold("dependency_cycle");
 const t=ready[0];pending.delete(t.id);ordered.push(t);
}
const mapped=ordered.map(t=>({task_id:t.id,owner_queue:t.owner,due_date:new Date(Date.parse(r.start_date+"T00:00:00Z")+t.offset_days*86400000).toISOString().slice(0,10),depends_on:[...t.depends_on],status:"DRAFT_REVIEW_REQUIRED"}));
if(mapped.some(t=>t.due_date<s.trusted.as_of.slice(0,10)))return hold("overdue_task_review_required");
s.proposed={tenant:r.tenant,journey_id:r.journey_id,employee_id:r.employee_id,revision:r.revision,start_date:r.start_date,template_id:r.template_id,template_version:r.template_version,approval_id:a.approval_id,approval_version:a.version,evidence_id:d.evidence_id,evidence_version:d.version,profile:{employee_id:r.employee_id,start_date:r.start_date,status:"PROFILE_DRAFT_ONLY"},tasks:mapped,status:"REVIEW_REQUIRED",provisioned:false,notified:false};
return emit();
