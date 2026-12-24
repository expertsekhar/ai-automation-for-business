if(s.status!=="PENDING")return emit();
const {snapshot:b,policy:p}=s;
const sum=(rows,cat)=>rows.filter(r=>r.category===cat).reduce((n,r)=>n+r.amount_minor,0);
const rows=p.categories.map(c=>{
 const a=sum(b.actuals,c.id),v=sum(b.budget,c.id),delta=a-v;
 const direction=delta===0?"NEUTRAL":(c.kind==="REVENUE"?delta>0:delta<0)?"FAVORABLE":"UNFAVORABLE";
 const reason=v===0&&a!==0?"ZERO_BUDGET":Math.abs(delta)>=p.material_minor?"MATERIAL":null;
 return {category:c.id,kind:c.kind,actual_minor:a,budget_minor:v,variance_minor:delta,variance_bps:v===0?null:Math.round(delta*10000/v),direction,flag:reason,actual_refs:b.actuals.filter(r=>r.category===c.id).map(r=>({source_ref:r.source_ref,version:r.version})),budget_ref:b.budget.find(r=>r.category===c.id).source_ref};
});
const totals={actual_count:b.actuals.length,budget_count:b.budget.length,actual_revenue_minor:rows.filter(r=>r.kind==="REVENUE").reduce((n,r)=>n+r.actual_minor,0),actual_expense_minor:rows.filter(r=>r.kind==="EXPENSE").reduce((n,r)=>n+r.actual_minor,0),budget_revenue_minor:rows.filter(r=>r.kind==="REVENUE").reduce((n,r)=>n+r.budget_minor,0),budget_expense_minor:rows.filter(r=>r.kind==="EXPENSE").reduce((n,r)=>n+r.budget_minor,0)};
if(Object.values(totals).some(v=>!int(v)))return hold("aggregate_bound");
if(!same(totals,b.control))return hold("control_reconciliation_failed");
const ap=totals.actual_revenue_minor-totals.actual_expense_minor,bp=totals.budget_revenue_minor-totals.budget_expense_minor;
const profit={actual_minor:ap,budget_minor:bp,variance_minor:ap-bp};
s.plan={rows,totals,profit,observations:rows.filter(r=>r.flag!==null).map(r=>({category:r.category,variance_minor:r.variance_minor,direction:r.direction,reason:r.flag}))};
return emit();
