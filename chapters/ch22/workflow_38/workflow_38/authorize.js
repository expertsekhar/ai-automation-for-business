s.status="PENDING";s.reason=null;
const t=s.trusted,p=s.policy,b=s.snapshot;
if(!goodContext(t,"FINANCE_REPORT_REVIEWER"))return hold("session_invalid");
const expected=[{id:"REV",kind:"REVENUE"},{id:"COGS",kind:"EXPENSE"},{id:"PAYROLL",kind:"EXPENSE"},{id:"OPS",kind:"EXPENSE"},{id:"TRAVEL",kind:"EXPENSE"}];
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||p.material_minor!==200000||!same(p.categories,expected))return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||Date.parse(b.as_of)>Date.parse(t.as_of)||Date.parse(t.as_of)-Date.parse(b.as_of)>600000)return hold("snapshot_invalid_or_stale");
if(b.period!=="2027-01"||b.period_start!=="2027-01-01"||b.period_end!=="2027-01-31"||b.period_end>=b.as_of.slice(0,10)||b.close_status!=="CLOSED_RECONCILED"||b.currency!=="USD"||b.basis!=="MANAGEMENT_PL"||!pos(b.budget_version))return hold("period_or_basis_invalid");
const allowed=new Set(p.categories.map(x=>x.id));
for(const [rows,status] of [[b.actuals,"POSTED"],[b.budget,"APPROVED"]]){
 if(!Array.isArray(rows)||rows.length>100||rows.some(r=>!scope(r,t)||!id(r.row_id)||!id(r.source_ref)||!pos(r.version)||!allowed.has(r.category)||r.period!==b.period||r.currency!==b.currency||!int(r.amount_minor)||r.status!==status))return hold("row_invalid");
}
const all=[...b.actuals,...b.budget];
for(const k of ["row_id","source_ref"])if(new Set(all.map(r=>r[k])).size!==all.length)return hold("duplicate_source");
if(b.budget.length!==p.categories.length||new Set(b.budget.map(r=>r.category)).size!==p.categories.length)return hold("budget_category_coverage");
if(!obj(b.control)||!keys(b.control,["actual_count","actual_revenue_minor","actual_expense_minor","budget_count","budget_revenue_minor","budget_expense_minor"])||Object.values(b.control).some(x=>!int(x)))return hold("control_invalid");
return emit();
