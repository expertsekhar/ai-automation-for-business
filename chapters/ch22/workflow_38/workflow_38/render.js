let reason=s.reason,report=null;
if(s.status==="PENDING"){
 if(!same(s.mock_model,{observations:s.plan.observations}))reason="model_output_rejected";
 else report={tenant:s.trusted.tenant,entity:s.trusted.entity,as_of:s.trusted.as_of,snapshot_id:s.snapshot.snapshot_id,snapshot_version:s.snapshot.version,policy_id:s.policy.id,policy_version:s.policy.version,period:s.snapshot.period,budget_version:s.snapshot.budget_version,currency:s.snapshot.currency,basis:s.snapshot.basis,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"MANAGEMENT_REPORT_DRAFT":"HOLD",reason:report?null:reason,report,model_api_called:false,report_published:false,journal_posted:false,external_write_permitted:false}}];
