s.status="PENDING";s.reason=null;
const t=s.trusted,p=s.policy,b=s.snapshot;
if(!goodContext(t,"EXPENSE_REVIEWER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||!same(p.limits_minor,{MEAL:5000,HOTEL:20000,TRANSPORT:10000})||p.submission_days!==30)return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||Date.parse(b.as_of)>Date.parse(t.as_of)||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||b.currency!=="USD"||!Array.isArray(b.claims)||b.claims.length>100||!Array.isArray(b.history)||b.history.length>100)return hold("snapshot_invalid_or_stale");
const today=b.as_of.slice(0,10);
if(b.history.some(h=>!obj(h)||!id(h.reference)||!id(h.source_ref)||!pos(h.version)||h.status!=="REVIEWED_PRIOR_CLAIM")||new Set(b.history.map(h=>h.reference)).size!==b.history.length||new Set(b.history.map(h=>h.source_ref)).size!==b.history.length)return hold("history_invalid");
for(const c of b.claims){
 if(!scope(c,t)||!id(c.claim_id)||!id(c.source_ref)||!id(c.employee_ref)||!pos(c.version)||!Object.hasOwn(p.limits_minor,c.category)||!pos(c.amount_minor)||c.currency!==b.currency||!date(c.expense_date)||!date(c.submitted_date)||c.expense_date>c.submitted_date||c.submitted_date>today||c.status!=="SUBMITTED")return hold("claim_invalid");
 if(c.receipt!==null){
 const r=c.receipt;
 if(!obj(r)||!id(r.reference)||!id(r.merchant_id)||!pos(r.amount_minor)||!date(r.date)||r.date>today||!pos(r.version)||typeof r.currency!=="string"||!["SOURCE_VERIFIED","PENDING"].includes(r.status))return hold("receipt_invalid");
 }
}
for(const k of ["claim_id","source_ref"])if(new Set(b.claims.map(c=>c[k])).size!==b.claims.length)return hold("duplicate_claim");
if(b.claims.some(c=>b.history.some(h=>h.source_ref===c.source_ref)))return hold("history_claim_conflict");
return emit();
