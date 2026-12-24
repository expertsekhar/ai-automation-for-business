let report=null;
if(s.status==="PENDING"){
 const {snapshot:b,trusted:t,policy:p}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"VENDOR_REVIEW_QUEUE":"HOLD",reason:report?null:s.reason,report,document_scanned:false,bank_verified_live:false,vendor_created:false,vendor_activated:false,external_write_permitted:false}}];
