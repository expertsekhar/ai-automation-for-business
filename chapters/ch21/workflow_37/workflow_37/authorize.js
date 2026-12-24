s.status="PENDING";s.reason=null;
const t=s.trusted,p=s.policy,b=s.snapshot;
if(!goodContext(t,"VENDOR_REVIEWER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||!same(p.required_docs,["REGISTRATION","TAX_CERT","INSURANCE"])||p.bank_max_age_days!==30)return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||Date.parse(b.as_of)>Date.parse(t.as_of)||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||!Array.isArray(b.applications)||b.applications.length>100||!Array.isArray(b.existing_registry_ids)||b.existing_registry_ids.some(x=>!id(x))||new Set(b.existing_registry_ids).size!==b.existing_registry_ids.length)return hold("snapshot_invalid_or_stale");
const today=t.as_of.slice(0,10);
for(const a of b.applications){
 if(!scope(a,t)||!id(a.application_id)||!pos(a.version)||!id(a.registry_id)||!id(a.submitted_by)||a.status!=="SUBMITTED"||!obj(a.bank_evidence)||!id(a.bank_evidence.reference)||!["VERIFIED","PENDING","FAILED"].includes(a.bank_evidence.status)||!id(a.bank_evidence.checked_by)||!iso(a.bank_evidence.checked_at)||a.bank_evidence.checked_at>b.as_of||!Array.isArray(a.docs)||a.docs.length>10)return hold("application_invalid");
 if(a.docs.some(d=>!obj(d)||!id(d.document_id)||!pos(d.version)||!p.required_docs.includes(d.kind)||!id(d.source_ref)||!["CLEAN","PENDING","QUARANTINED"].includes(d.scan_status)||!["VERIFIED","PENDING","FAILED"].includes(d.review_status)||!id(d.subject_registry)||!date(d.issued)||d.issued>today||(d.kind==="REGISTRATION"?d.valid_until!==null:!date(d.valid_until)||d.valid_until<d.issued)||!id(d.verified_by)||!iso(d.verified_at)||d.verified_at>b.as_of||d.verified_at.slice(0,10)<d.issued)||new Set(a.docs.map(d=>d.kind)).size!==a.docs.length)return hold("document_invalid_or_ambiguous");
}
for(const key of ["application_id"])if(new Set(b.applications.map(a=>a[key])).size!==b.applications.length)return hold("duplicate_application");
const docs=b.applications.flatMap(a=>a.docs);
for(const key of ["document_id","source_ref"])if(new Set(docs.map(d=>d[key])).size!==docs.length)return hold("duplicate_document_evidence");
if(new Set(b.applications.map(a=>a.bank_evidence.reference)).size!==b.applications.length)return hold("duplicate_bank_evidence");
return emit();
