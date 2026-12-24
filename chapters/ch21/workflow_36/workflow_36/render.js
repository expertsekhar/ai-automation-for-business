let report=null;
if(s.status==="PENDING"){
 const {snapshot:b,trusted:t,policy:p}=s;
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,rfq_id:b.rfq.id,rfq_version:b.rfq.version,currency:b.rfq.currency,tax_basis:b.rfq.tax_basis,delivery_basis:b.rfq.delivery_basis,...s.plan,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:report?(report.ranked.length?"RFQ_COMPARISON_DRAFT":"NO_COMPARABLE_BIDS"):"HOLD",reason:report?null:s.reason,report,award_created:false,po_created:false,message_sent:false,external_write_permitted:false}}];
