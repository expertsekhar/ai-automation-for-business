let report=null;
if(s.status==="PENDING"){
 const {snapshot:b,trusted:t,policy:p}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,currency:b.currency,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"EXPENSE_REVIEW_QUEUE":"HOLD",reason:report?null:s.reason,report,receipt_scanned:false,claim_approved:false,claim_rejected:false,payment_initiated:false,external_write_permitted:false}}];
