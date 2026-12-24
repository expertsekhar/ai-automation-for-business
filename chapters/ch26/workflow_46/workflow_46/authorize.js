s.status="PENDING";s.reason=null;
const {trusted:t,policy:p,snapshot:b}=s;
const matrix={HIGH:{HIGH:"P1",MEDIUM:"P2",LOW:"P3"},MEDIUM:{HIGH:"P2",MEDIUM:"P3",LOW:"P4"},LOW:{HIGH:"P3",MEDIUM:"P4",LOW:"P4"}};
const targets={P1:15,P2:60,P3:240,P4:480};
const catalog=[
 {service:"PAYMENTS",signal:"HTTP_5XX",runbook_id:"KB-101",version:2,step:"REVIEW_ERROR_DASHBOARD"},
 {service:"PORTAL",signal:"LATENCY",runbook_id:"KB-102",version:1,step:"REVIEW_LATENCY_DASHBOARD"},
 {service:"ERP",signal:"DISK_CAPACITY",runbook_id:"KB-103",version:3,step:"REVIEW_CAPACITY_REPORT"},
 {service:"IDENTITY",signal:"LOGIN_FAILURE",runbook_id:"KB-104",version:2,step:"REVIEW_AUTH_STATUS"}
];
if(!goodContext(t,"SERVICE_DESK_REVIEWER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||p.max_snapshot_age_min!==10||!same(p.matrix,matrix)||!same(p.ack_target_minutes,targets)||!same(p.catalog,catalog))return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||b.as_of>t.as_of||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||!Array.isArray(b.tickets)||b.tickets.length>100)return hold("snapshot_invalid_or_stale");
const ids=new Set(),refs=new Set();
const uniq=(set,v)=>!set.has(v)&&(set.add(v),true);
const level=x=>x===null||["HIGH","MEDIUM","LOW"].includes(x);
for(const r of b.tickets){
 if(!scope(r,t)||!id(r.ticket_id)||!uniq(ids,r.ticket_id)||!id(r.source_ref)||!uniq(refs,r.source_ref)||!pos(r.version)||!id(r.evidence_ref)||!uniq(refs,r.evidence_ref)||!pos(r.evidence_version))return hold("ticket_identity_or_scope");
 if(!["INCIDENT","REQUEST"].includes(r.kind)||!["PAYMENTS","PORTAL","ERP","IDENTITY"].includes(r.service)||!["HTTP_5XX","LATENCY","DISK_CAPACITY","LOGIN_FAILURE","UNKNOWN"].includes(r.signal)||!level(r.impact)||!level(r.urgency)||!["YES","NO","UNKNOWN"].includes(r.security_signal)||!["NEW","ACKNOWLEDGED","RESOLVED"].includes(r.state))return hold("ticket_enum_invalid");
 if(!iso(r.opened_at)||r.opened_at>b.as_of||!(r.ack_at===null||iso(r.ack_at)&&r.ack_at>=r.opened_at&&r.ack_at<=b.as_of)||!(r.resolved_at===null||iso(r.resolved_at)&&r.ack_at!==null&&r.resolved_at>=r.ack_at&&r.resolved_at<=b.as_of))return hold("ticket_chronology_invalid");
 if((r.state==="NEW"&&(r.ack_at!==null||r.resolved_at!==null))||(r.state==="ACKNOWLEDGED"&&(r.ack_at===null||r.resolved_at!==null))||(r.state==="RESOLVED"&&r.resolved_at===null))return hold("ticket_state_conflict");
}
return emit();
