// Group the entire certified batch before releasing any proposed record.
// Exact equality follows the explicit allowlisted field contract.
const a=$input.all();
const hold=reason=>[{json:{status:'HOLD',reason,posting_permitted:false}}];
if(a.length!==1)return hold('expected_single_batch');
const f=a[0].json;
if(!f||f.complete!==true)return hold('incomplete_batch');
if(!Array.isArray(f.documents)||f.documents.length>1000||
   !Number.isInteger(f.batch_size)||f.batch_size<1||f.batch_size>100)
  return hold('invalid_batch');
const fields=['vendor','invoice','currency','net_minor','tax_minor','total_minor','confidence'];
const map=new Map();let exact_duplicate_rows=0;
for(const d of f.documents){
  if(!d||typeof d.id!=='string'||!/^D-\d{3,8}$/.test(d.id))return hold('invalid_document_id');
  // Require primitive scalar values, so canonical signatures cannot collide via nested data.
  if(fields.some(k=>d[k]!==null&&d[k]!==undefined&&!['string','number','boolean'].includes(typeof d[k])))return hold('invalid_field_shape');
  const record=Object.fromEntries(fields.map(k=>[k,d[k]??null]));
  const sig=JSON.stringify(fields.map(k=>record[k]));
  if(!map.has(d.id))map.set(d.id,{id:d.id,record,signatures:new Set(),business_keys:new Set()});
  const g=map.get(d.id);
  if(g.signatures.has(sig))exact_duplicate_rows++;
  g.signatures.add(sig);
  if(typeof record.vendor==='string'&&/^V-\d{3,8}$/.test(record.vendor)&&
     typeof record.invoice==='string'&&/^INV-\d{3,12}$/.test(record.invoice))
    g.business_keys.add(record.vendor+':'+record.invoice);
}
const groups=[...map.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(g=>({
 id:g.id,business_keys:[...g.business_keys],conflict:g.signatures.size>1,record:g.signatures.size===1?g.record:null
}));
return [{json:{status:'GROUPED',input_rows:f.documents.length,exact_duplicate_rows,
 batch_size:f.batch_size,groups}}];
