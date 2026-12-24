if(s.status!=="PENDING")return emit();
const {rfq:r,bids}=s.snapshot,p=s.policy,t=s.trusted;
const rows=[];
for(const q of bids){
 const reasons=[];
 if(q.review_status!=="SOURCE_VERIFIED")reasons.push("SOURCE_NOT_VERIFIED");
 if(q.received>r.deadline)reasons.push("LATE");
 if(q.valid_until<t.as_of.slice(0,10))reasons.push("EXPIRED");
 if(q.currency!==r.currency)reasons.push("CURRENCY_MISMATCH");
 if(q.delivery_basis!==r.delivery_basis||q.tax_basis!==r.tax_basis)reasons.push("TERMS_MISMATCH");
 if(q.lead_days>p.max_lead_days)reasons.push("LEAD_TIME");
 if(q.warranty_months<p.min_warranty_months)reasons.push("WARRANTY");
 const complete=q.lines.length===r.lines.length&&r.lines.every(l=>q.lines.some(b=>b.sku===l.sku&&b.quantity===l.quantity));
 if(!complete)reasons.push("SCOPE_MISMATCH");
 let cost=null;
 if(complete&&q.currency===r.currency&&q.delivery_basis===r.delivery_basis&&q.tax_basis===r.tax_basis&&q.review_status==="SOURCE_VERIFIED"){
   const subtotal=q.lines.reduce((n,l)=>n+l.quantity*l.unit_minor,0);
   const total=subtotal+q.freight_minor;
   if(!int(total))return hold("cost_bound");
   cost={subtotal_minor:subtotal,freight_minor:q.freight_minor,total_minor:total};
 }
 rows.push({supplier_id:q.supplier_id,bid_id:q.bid_id,bid_version:q.version,source_ref:q.source_ref,lead_days:q.lead_days,warranty_months:q.warranty_months,valid_until:q.valid_until,cost,reasons,eligible:reasons.length===0});
}
const comparable=rows.filter(x=>x.eligible).sort((a,b)=>a.cost.total_minor-b.cost.total_minor||a.supplier_id.localeCompare(b.supplier_id));
const ranked=comparable.map(q=>({supplier_id:q.supplier_id,total_minor:q.cost.total_minor,rank:1+comparable.filter(x=>x.cost.total_minor<q.cost.total_minor).length}));
s.plan={rows,ranked,unanswered:r.invited_suppliers.filter(x=>!bids.some(q=>q.supplier_id===x)),tie_at_lowest:ranked.length>1&&ranked[0].total_minor===ranked[1].total_minor};
return emit();
