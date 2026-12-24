let report=null;
if(s.status==="PENDING"){
 const {trusted:t,policy:p,snapshot:b}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,policy_id:p.id,policy_version:p.version,snapshot_id:b.snapshot_id,snapshot_version:b.version,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"SHIPMENT_REVIEW_DRAFT":"HOLD",reason:report?null:s.reason,report,model_api_called:false,case_created:false,case_updated:false,customer_contacted:false,carrier_contacted:false,delivery_promise_changed:false,external_write_permitted:false}}];
