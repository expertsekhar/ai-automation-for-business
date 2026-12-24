s.status="PENDING";s.reason=null;
const {trusted:t,policy:p,snapshot:b}=s;
if(!goodContext(t,"LOGISTICS_REVIEWER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||p.max_snapshot_age_min!==10||p.event_stale_hours!==24||p.eta_stale_hours!==12)return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||b.as_of>t.as_of||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||!Array.isArray(b.shipments)||b.shipments.length>100)return hold("snapshot_invalid_or_stale");
const ids=new Set(),refs=new Set(),events=new Set(),cases=new Set();
const unique=(set,x)=>!set.has(x)&&(set.add(x),true);
for(const r of b.shipments){
 if(!scope(r,t)||!id(r.shipment_id)||!unique(ids,r.shipment_id)||!id(r.source_ref)||!unique(refs,r.source_ref)||!pos(r.version)||!id(r.promise_ref)||!unique(refs,r.promise_ref)||!pos(r.promise_version)||!iso(r.promised_at)||!(r.existing_case_ref===null||id(r.existing_case_ref)&&unique(cases,r.existing_case_ref))||!Array.isArray(r.events)||r.events.length>100)return hold("shipment_identity_or_scope");
 for(const e of r.events){
  if(!scope(e,t)||!id(e.event_id)||!unique(events,e.event_id)||!id(e.source_ref)||!unique(refs,e.source_ref)||!pos(e.version)||!["IN_TRANSIT","OUT_FOR_DELIVERY","EXCEPTION","DELIVERED","CANCELLED"].includes(e.state)||!iso(e.event_time)||!iso(e.record_time)||e.event_time>e.record_time||e.record_time>b.as_of)return hold("event_invalid_or_duplicate");
 }
 if(r.eta!==null){
  const a=r.eta;
  if(!scope(a,t)||!id(a.source_ref)||!unique(refs,a.source_ref)||!pos(a.version)||!iso(a.eta)||!iso(a.published)||a.published>b.as_of||a.eta<a.published)return hold("eta_invalid");
 }
}
if([...cases].some(x=>refs.has(x)))return hold("source_ref_conflict");
return emit();
