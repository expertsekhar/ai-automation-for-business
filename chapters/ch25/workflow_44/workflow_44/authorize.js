s.status="PENDING";s.reason=null;
const {trusted:t,policy:p,snapshot:b}=s;
if(!goodContext(t,"INVENTORY_PLANNER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||p.warehouse!=="WH-01"||p.uom!=="EA"||p.max_snapshot_age_min!==10||p.horizon_max_days!==30)return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||b.as_of>t.as_of||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||b.as_of.slice(0,10)!==t.as_of.slice(0,10)||!Array.isArray(b.stocks)||b.stocks.length>100)return hold("snapshot_invalid_or_stale");
const refs=new Set(),skus=new Set(),receipts=new Set(),plans=new Set();
const unique=(set,x)=>!set.has(x)&&(set.add(x),true);
for(const r of b.stocks){
 if(!scope(r,t)||!id(r.sku)||r.warehouse!==p.warehouse||r.uom!==p.uom||!id(r.source_ref)||!pos(r.version)||!id(r.planning_ref)||!pos(r.planning_version)||!unique(skus,r.sku)||!unique(refs,r.source_ref)||!unique(plans,r.planning_ref))return hold("stock_identity_or_scope");
 if(![r.physical,r.blocked,r.reserved,r.daily_uncommitted,r.safety].every(int)||r.blocked+r.reserved>r.physical||!pos(r.lead_days)||!pos(r.review_days)||r.lead_days+r.review_days>p.horizon_max_days||![r.moq,r.pack,r.max_order].every(pos)||!Array.isArray(r.receipts)||r.receipts.length>100)return hold("stock_quantities_or_policy");
 for(const q of r.receipts){
  if(!scope(q,t)||!id(q.receipt_id)||!id(q.source_ref)||!pos(q.version)||!unique(receipts,q.receipt_id)||!unique(refs,q.source_ref)||!pos(q.qty)||!date(q.due)||!["CONFIRMED","UNCONFIRMED"].includes(q.state))return hold("receipt_invalid_or_duplicate");
 }
}
if([...plans].some(x=>refs.has(x)))return hold("source_ref_conflict");
return emit();
