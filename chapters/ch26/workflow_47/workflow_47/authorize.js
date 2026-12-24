s.status="PENDING";s.reason=null;
const {trusted:t,policy:p,snapshot:b}=s;
if(!goodContext(t,"APPROVAL_REVIEWER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||p.max_snapshot_age_min!==10||p.kind!=="SAAS_ONBOARDING"||p.currency!=="INR"||!same(p.base_stages,[["DEPT_OWNER"],["SECURITY"],["PROCUREMENT"]])||p.privacy_if_personal_data!==true||p.finance_if_paid!==true)return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||b.as_of>t.as_of||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||!Array.isArray(b.requests)||b.requests.length>100)return hold("snapshot_invalid_or_stale");
const ids=new Set(),refs=new Set(),voteids=new Set();
const uniq=(set,v)=>!set.has(v)&&(set.add(v),true);
const role=x=>["DEPT_OWNER","SECURITY","PRIVACY","PROCUREMENT","FINANCE"].includes(x);
for(const r of b.requests){
 if(!scope(r,t)||!id(r.request_id)||!uniq(ids,r.request_id)||!id(r.source_ref)||!uniq(refs,r.source_ref)||!pos(r.version)||!id(r.requester)||!id(r.policy_id)||!pos(r.policy_version))return hold("request_identity_or_scope");
 if(r.kind!==p.kind||r.currency!==p.currency||!int(r.annual_spend_minor)||!["YES","NO","UNKNOWN"].includes(r.personal_data)||!iso(r.submitted_at)||r.submitted_at>b.as_of||!iso(r.due_at)||r.due_at<=r.submitted_at||!Array.isArray(r.assignments)||r.assignments.length>10||!Array.isArray(r.decisions)||r.decisions.length>10)return hold("request_contract_invalid");
 for(const a of r.assignments)if(!scope(a,t)||!role(a.role)||!id(a.actor)||!id(a.assignment_ref)||!pos(a.version)||!uniq(refs,a.assignment_ref))return hold("assignment_invalid_or_duplicate");
 for(const d of r.decisions){
  if(!scope(d,t)||!id(d.decision_id)||!uniq(voteids,d.decision_id)||!id(d.source_ref)||!uniq(refs,d.source_ref)||!pos(d.version)||!id(d.request_id)||!pos(d.request_version)||!id(d.policy_id)||!pos(d.policy_version)||!role(d.role)||!id(d.actor)||!["APPROVE","REJECT"].includes(d.outcome)||!iso(d.decided_at)||d.decided_at>b.as_of)return hold("decision_invalid_or_duplicate");
 }
}
return emit();
