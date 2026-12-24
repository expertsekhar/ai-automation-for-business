let reason=s.reason,report=null;
if(s.status==="PENDING"){
 if(!same(s.mock_model,{observations:s.plan.observations}))reason="model_output_rejected";
 else report={tenant:s.trusted.tenant,entity:s.trusted.entity,snapshot_id:s.snapshot.snapshot_id,snapshot_version:s.snapshot.version,opening_version:s.snapshot.opening.version,cutoff:s.snapshot.opening.cutoff,currency:s.snapshot.currency,policy_id:s.policy.id,policy_version:s.policy.version,buffer_minor:s.policy.buffer_minor,raw_weeks:s.plan.raw_weeks,scenarios:s.plan.scenarios,observations:s.plan.observations,review_status:"TREASURY_REVIEW_REQUIRED"};
}
return [{json:{status:report?"FORECAST_REVIEW_DRAFT":"HOLD",reason:report?null:reason,report,model_api_called:false,transaction_executed:false,payment_authorized:false,external_write_permitted:false}}];
