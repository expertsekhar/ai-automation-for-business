// Apply an independent business contract; produce no system mutation.
const fields=['currency','quantity','request_id','sku','unit_price_minor'];
const allowedSku=new Set(['PAPER-A4','PEN-BLUE','NOTE-A5']);
function check(v) {
  if (!v || typeof v!=='object' || Array.isArray(v) ||
      Object.keys(v).sort().join('|') !== fields.join('|'))
    return 'schema_keys';
  if (typeof v.request_id !== 'string' ||
      !/^PR-[0-9]{3}$/.test(v.request_id) ||
      typeof v.sku !== 'string' || !allowedSku.has(v.sku) ||
      !['INR','USD'].includes(v.currency))
    return 'invalid_reference';
  if (!Number.isSafeInteger(v.quantity) || v.quantity<1 ||
      v.quantity>1000 || !Number.isSafeInteger(v.unit_price_minor) ||
      v.unit_price_minor<1 || v.unit_price_minor>10000000)
    return 'invalid_amount';
  if (v.quantity*v.unit_price_minor>50000000)
    return 'total_limit';
  return null;
}
return $input.all().map(i=>{
  const r=i.json;
  const base={row:r.row,event_id:r.event_id,provider:r.provider,
    attempts:r.attempts,contract:'purchase-draft-v1'};
  if (r.state!=='CANDIDATE')
    return {json:{...base,status:r.state,reason:r.reason}};
  const reason=check(r.candidate);
  if (reason) return {json:{...base,status:'REVIEW',reason}};
  const v=r.candidate;
  return {json:{...base,status:'DRAFT_REVIEW',
    reason:'human_source_verification_required',
    draft:{request_id:v.request_id,sku:v.sku,quantity:v.quantity,
      unit_price_minor:v.unit_price_minor,currency:v.currency,
      total_minor:v.quantity*v.unit_price_minor}}};
});
