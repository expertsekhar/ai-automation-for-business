if(s.status!=="PENDING")return emit();
const b=s.snapshot,p=s.policy,t=s.trusted,today=t.as_of.slice(0,10);
const rows=b.applications.map(a=>{
 const reasons=[];
 if(b.existing_registry_ids.includes(a.registry_id)||b.applications.filter(x=>x.registry_id===a.registry_id).length>1)reasons.push("DUPLICATE_REGISTRY_REVIEW");
 for(const kind of p.required_docs){
   const d=a.docs.find(x=>x.kind===kind);
   if(!d){reasons.push(kind+":MISSING");continue}
   if(d.scan_status!=="CLEAN"){reasons.push(kind+":QUARANTINE_OR_PENDING");continue}
   if(d.review_status!=="VERIFIED")reasons.push(kind+":UNVERIFIED");
   if(d.subject_registry!==a.registry_id)reasons.push(kind+":IDENTITY_MISMATCH");
   if(d.verified_by===a.submitted_by)reasons.push(kind+":REVIEWER_CONFLICT");
   if(d.valid_until!==null&&d.valid_until<today)reasons.push(kind+":EXPIRED");
 }
 const bank=a.bank_evidence;
 if(bank.status!=="VERIFIED")reasons.push("BANK_CHECK_PENDING_OR_FAILED");
 if(bank.checked_by===a.submitted_by)reasons.push("BANK_REVIEWER_CONFLICT");
 if(Date.parse(t.as_of)-Date.parse(bank.checked_at)>p.bank_max_age_days*86400000)reasons.push("BANK_CHECK_STALE");
 return {application_id:a.application_id,application_version:a.version,registry_id:a.registry_id,document_refs:a.docs.map(d=>({kind:d.kind,document_id:d.document_id,version:d.version,source_ref:d.source_ref})),bank_evidence_ref:bank.reference,reasons,review_state:reasons.length?"EXCEPTION_REVIEW":"READY_FOR_HUMAN_REVIEW"};
});
s.plan={rows,ready_count:rows.filter(r=>!r.reasons.length).length,exception_count:rows.filter(r=>r.reasons.length).length};
return emit();
