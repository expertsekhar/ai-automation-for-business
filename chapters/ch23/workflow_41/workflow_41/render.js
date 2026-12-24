let report=null;
if(s.status==="PENDING"){
 const {trusted:t,policy:p,snapshot:b}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,product:p.product,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"TICKET_ROUTING_REVIEW_DRAFTS":"HOLD",reason:report?null:s.reason,report,model_api_called:false,ticket_updated:false,assignment_created:false,notification_sent:false,external_write_permitted:false}}];
