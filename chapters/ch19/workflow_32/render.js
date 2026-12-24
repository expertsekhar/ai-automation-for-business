let reason=s.reason,draft=null;
if(s.status==="PENDING"){
 const c=s.canonical_invoice,t=s.trusted,d=s.document;
 const suppliers=s.supplier_master.filter(x=>scope(x,t)&&x.supplier_id===c.supplier_id);
 if(suppliers.length!==1||suppliers[0].status!=="ACTIVE"||suppliers[0].currency!==c.currency)reason="supplier_not_authorized";
 else if(s.invoice_index.keys.includes(invkey(c.supplier_id,c.invoice_no)))reason="duplicate_invoice_key";
 else if(!same(s.mock_model,c))reason="model_output_rejected";
 else draft={tenant:t.tenant,entity:t.entity,document_id:d.document_id,document_version:d.version,index_version:s.invoice_index.version,invoice:c,review_status:"HUMAN_REVIEW_REQUIRED"};
}
return [{json:{status:draft?"INVOICE_REVIEW_DRAFT":"HOLD",reason:draft?null:reason,draft,model_api_called:false,posted:false,payment_authorized:false,external_write_permitted:false}}];
