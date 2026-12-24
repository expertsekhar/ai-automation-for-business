const x=$input.all()[0].json;
if(x.status!=='GROUPED')return [{json:x}];
const decisions=[],batches=[];
const minor=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
const vendor=v=>typeof v==='string'&&/^V-\d{3,8}$/.test(v);
const invoice=v=>typeof v==='string'&&/^INV-\d{3,12}$/.test(v);
const keys=new Map();
// Cross-document identity must be checked before batching.
for(const g of x.groups)for(const k of g.business_keys)keys.set(k,(keys.get(k)||0)+1);
function validate(g){
 if(g.conflict)return ['document_identity_conflict'];
 const r=g.record, reasons=[];
 if(!vendor(r.vendor))reasons.push('invalid_vendor');
 if(!invoice(r.invoice))reasons.push('invalid_invoice_id');
 if(keys.get(r.vendor+':'+r.invoice)>1)reasons.push('duplicate_business_key');
 if(r.currency!=='INR')reasons.push('unsupported_currency');
 if(![r.net_minor,r.tax_minor,r.total_minor].every(minor)||r.total_minor===0)
  reasons.push('invalid_amount');
 else if(r.net_minor+r.tax_minor!==r.total_minor)reasons.push('total_mismatch');
 if(typeof r.confidence!=='number'||!Number.isFinite(r.confidence)||r.confidence<0.9||r.confidence>1)
  reasons.push('confidence_review');
 return reasons;
}
for(let start=0;start<x.groups.length;start+=x.batch_size){
 const batch=x.groups.slice(start,start+x.batch_size);
 batches.push(batch.map(g=>g.id));
 for(const g of batch){
  const reasons=validate(g);
  decisions.push({id:g.id,decision:reasons.length?'REVIEW':'READY_FOR_REVIEW',
    reasons,proposed:reasons.length?null:{...g.record}});
 }
}
return [{json:{status:'PREVIEW',input_rows:x.input_rows,exact_duplicate_rows:x.exact_duplicate_rows,
  batches,decisions,posting_permitted:false}}];
