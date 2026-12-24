let report=null;
if(s.status==="PENDING"){
 const {trusted:t,snapshot:b,policy:p}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,survey_id:p.survey_id,survey_version:p.survey_version,window_start:b.window_start,window_end:b.window_end,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?"SATISFACTION_REVIEW_DRAFT":"HOLD",reason:report?null:s.reason,report,model_api_called:false,case_created:false,customer_contacted:false,report_published:false,external_write_permitted:false}}];
