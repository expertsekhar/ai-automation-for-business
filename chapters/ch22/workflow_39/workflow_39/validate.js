if(s.status!=="PENDING")return emit();
const b=s.snapshot,p=s.policy;
const days=(a,z)=>Math.round((Date.parse(z+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/86400000);
const fp=r=>[r.merchant_id,r.date,r.currency,r.amount_minor].join(":");
const rows=b.claims.map(c=>{
 const reasons=[],r=c.receipt,age=days(c.expense_date,c.submitted_date);
 if(c.amount_minor>p.limits_minor[c.category])reasons.push("CATEGORY_LIMIT");
 if(age>p.submission_days)reasons.push("LATE_SUBMISSION");
 if(r===null)reasons.push("RECEIPT_MISSING");
 else{
  if(r.status!=="SOURCE_VERIFIED")reasons.push("RECEIPT_UNVERIFIED");
  if(r.currency!==c.currency||r.amount_minor!==c.amount_minor||r.date!==c.expense_date)reasons.push("RECEIPT_MISMATCH");
  if(b.claims.filter(x=>x.receipt?.reference===r.reference).length>1)reasons.push("DUPLICATE_RECEIPT_REFERENCE");
  if(b.claims.some(x=>x.claim_id!==c.claim_id&&x.receipt!==null&&x.receipt.reference!==r.reference&&fp(x.receipt)===fp(r)))reasons.push("POTENTIAL_RECEIPT_FINGERPRINT_MATCH");
  if(b.history.some(h=>h.reference===r.reference))reasons.push("PRIOR_RECEIPT_REFERENCE");
 }
 return {claim_id:c.claim_id,claim_version:c.version,source_ref:c.source_ref,employee_ref:c.employee_ref,category:c.category,amount_minor:c.amount_minor,limit_minor:p.limits_minor[c.category],submission_days:age,receipt_ref:r?.reference??null,receipt_version:r?.version??null,prior_evidence_refs:r?b.history.filter(h=>h.reference===r.reference).map(h=>({source_ref:h.source_ref,version:h.version})):[],reasons,review_state:reasons.length?"EXCEPTION_REVIEW":"READY_FOR_HUMAN_REVIEW"};
});
const ready=rows.filter(r=>r.reasons.length===0),exceptions=rows.filter(r=>r.reasons.length!==0);
const total=rows.reduce((n,r)=>n+r.amount_minor,0);if(!int(total))return hold("aggregate_bound");
s.plan={rows,ready_count:ready.length,exception_count:exceptions.length,total_minor:total,ready_minor:ready.reduce((n,r)=>n+r.amount_minor,0),exception_minor:exceptions.reduce((n,r)=>n+r.amount_minor,0)};
return emit();
