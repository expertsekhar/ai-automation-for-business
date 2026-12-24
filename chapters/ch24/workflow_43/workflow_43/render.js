let report=null;
if(s.status==="PENDING"){
 const {trusted:t,snapshot:b,policy:p}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,product:p.product,prior_window:[b.prior_start,b.prior_end],current_window:[b.current_start,b.current_end],...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"RETENTION_REVIEW_DRAFT":"HOLD",reason:report?null:s.reason,report,model_api_called:false,customer_contacted:false,offer_created:false,subscription_changed:false,case_created:false,external_write_permitted:false}}];
