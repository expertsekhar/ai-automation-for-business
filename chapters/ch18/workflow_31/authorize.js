s.status="PENDING";s.reason=null;
const t=s.trusted,a=t?.session,r=s.request,p=s.preference,l=s.learning_record;
if(!obj(t)||!id(t.tenant)||!iso(t.as_of)||!obj(a)||a.tenant!==t.tenant||!id(a.employee_id)||a.role!=="EMPLOYEE"||!id(a.region)||a.active!==true||!iso(a.expires)||a.expires<=t.as_of)return stop("session_invalid");
if(!obj(r)||Object.keys(r).some(k=>!["tenant","employee_id","plan_id","goals","budget_minutes"].includes(k))||r.tenant!==a.tenant||r.employee_id!==a.employee_id||!id(r.plan_id)||!Array.isArray(r.goals)||r.goals.length<1||r.goals.length>5||r.goals.some(g=>!id(g))||new Set(r.goals).size!==r.goals.length||!int(r.budget_minutes)||r.budget_minutes<30||r.budget_minutes>600)return stop("request_invalid");
if(!obj(p)||p.tenant!==r.tenant||p.employee_id!==r.employee_id||p.purpose!=="LEARNING_ROADMAP"||p.opt_in!==true||!int(p.version)||!iso(p.expires)||p.expires<=t.as_of)return stop("preference_missing_or_expired");
if(!obj(l)||l.tenant!==r.tenant||l.employee_id!==r.employee_id||!int(l.version)||!Array.isArray(l.completed)||l.completed.length>100||l.completed.some(c=>!obj(c)||!id(c.course_id)||!int(c.course_version)||c.status!=="VERIFIED_COMPLETION"||!iso(c.completed_at)||c.completed_at>t.as_of)||new Set(l.completed.map(c=>c.course_id)).size!==l.completed.length)return stop("learning_record_invalid");
return emit();
