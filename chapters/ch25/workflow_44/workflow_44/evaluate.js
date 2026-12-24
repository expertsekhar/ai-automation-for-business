if(s.status!=="PENDING")return emit();
const {trusted:t,snapshot:b}=s;
const today=t.as_of.slice(0,10);
const dayAfter=n=>new Date(Date.parse(today+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
const rows=b.stocks.map(r=>{
 const available=r.physical-r.blocked-r.reserved;
 const horizon_end=dayAfter(r.lead_days);
 const eligible=r.receipts.filter(q=>q.state==="CONFIRMED"&&q.due>today&&q.due<=horizon_end);
 const unresolved=r.receipts.filter(q=>q.state==="CONFIRMED"&&q.due<=today);
 const excluded=r.receipts.filter(q=>!eligible.includes(q));
 const incoming=eligible.reduce((a,q)=>a+q.qty,0);
 const position=available+incoming;
 const reorder_point=r.daily_uncommitted*r.lead_days+r.safety;
 const target=reorder_point+r.daily_uncommitted*r.review_days;
 const daily_projection=[{day:0,date:today,receipts:0,demand:0,closing:available}];
 let closing=available,min_projected=available,first_shortage_date=null;
 for(let d=1;d<=r.lead_days;d++){
  const date=dayAfter(d),receipts=eligible.filter(q=>q.due===date).reduce((a,q)=>a+q.qty,0);
  closing+=receipts-r.daily_uncommitted;
  if(closing<0&&first_shortage_date===null)first_shortage_date=date;
  min_projected=Math.min(min_projected,closing);
  daily_projection.push({day:d,date,receipts,demand:r.daily_uncommitted,closing});
 }
 let disposition="NO_ACTION",reason="ABOVE_REORDER_POINT",raw_gap=null,rounded_candidate=null,recommended_qty=null;
 if(unresolved.length){disposition="DATA_REVIEW";reason="CONFIRMED_RECEIPT_DUE_TODAY_OR_PAST";}
 else if(first_shortage_date){disposition="EXPEDITE_REVIEW";reason="PROJECTED_NEGATIVE_BEFORE_OR_AT_HORIZON";}
 else if(position<=reorder_point&&target>position){
  raw_gap=target-position;
  rounded_candidate=Math.ceil(Math.max(raw_gap,r.moq)/r.pack)*r.pack;
  if(rounded_candidate>r.max_order){disposition="CONSTRAINT_REVIEW";reason="ORDER_CAP_EXCEEDED";}
  else{disposition="REPLENISH_REVIEW";reason="REORDER_POINT_MET";recommended_qty=rounded_candidate;}
 }else if(position<=reorder_point){reason="NO_POSITIVE_TARGET_GAP";}
 return {sku:r.sku,warehouse:r.warehouse,uom:r.uom,source_ref:r.source_ref,source_version:r.version,planning_ref:r.planning_ref,planning_version:r.planning_version,available,horizon_end,incoming,position,reorder_point,target,daily_projection,min_projected,first_shortage_date,eligible_receipts:eligible.map(q=>({receipt_id:q.receipt_id,source_ref:q.source_ref,version:q.version,qty:q.qty,due:q.due})),excluded_receipts:excluded.map(q=>({receipt_id:q.receipt_id,source_ref:q.source_ref,version:q.version,reason:q.state==="UNCONFIRMED"?"UNCONFIRMED":q.due<=today?"DUE_TODAY_OR_PAST":"AFTER_HORIZON"})),disposition,reason,raw_gap,rounded_candidate,recommended_qty};
});
s.plan={rows,counts:Object.fromEntries(["REPLENISH_REVIEW","EXPEDITE_REVIEW","CONSTRAINT_REVIEW","DATA_REVIEW","NO_ACTION"].map(d=>[d,rows.filter(r=>r.disposition===d).length]))};
return emit();
