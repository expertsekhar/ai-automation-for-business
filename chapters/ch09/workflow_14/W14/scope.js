// Synthetic fixtures only. Real authorization belongs at the source.
const input=$input.all(), hold=reason=>[{json:{status:'HOLD',reason,publication_permitted:false}}];
if(input.length!==1)return hold('expected_one_snapshot');
const x=input[0].json,r=x&&x.request;
const safe=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
if(!x||x.complete!==true)return hold('incomplete_snapshot');
if(!r||typeof r.run_id!=='string'||!/^R-\d{3,8}$/.test(r.run_id)||r.tenant!=='ACME'||r.role!=='EMPLOYEE'||
 !date(r.as_of)||!safe(r.query,200)||!Number.isInteger(r.top_k)||r.top_k<1||r.top_k>5)return hold('invalid_request');
if(!Array.isArray(x.documents)||x.documents.length>100)return hold('invalid_corpus');
const keys=new Set(),active=new Set(),chunks=[];
for(const d of x.documents){
 if(!d||typeof d.doc_id!=='string'||!/^[A-Z]{2,5}-\d{3,8}$/.test(d.doc_id)||!Number.isInteger(d.version)||d.version<0||d.version>999||
 !safe(d.title,120)||typeof d.tenant!=='string'||!['ACME','OTHER'].includes(d.tenant)||!Array.isArray(d.roles)||d.roles.length<1||
 d.roles.some(v=>!['EMPLOYEE','FINANCE'].includes(v))||!date(d.effective_from)||
 !(d.effective_to===null||(date(d.effective_to)&&d.effective_from<d.effective_to))||
 !['PUBLISHED','DRAFT'].includes(d.status)||!Array.isArray(d.sections)||d.sections.length<1||d.sections.length>20)
  return hold('invalid_document');
 let key=d.tenant+':'+d.doc_id+':'+d.version;
 if(keys.has(key))return hold('duplicate_version');keys.add(key);
 const eligible=d.tenant===r.tenant&&d.roles.includes(r.role)&&d.status==='PUBLISHED'&&
  d.effective_from<=r.as_of&&(d.effective_to===null||r.as_of<d.effective_to);
 if(eligible){if(active.has(d.doc_id))return hold('overlapping_active_versions');active.add(d.doc_id);}
 const sectionIds=new Set();
 for(const s of d.sections){
  if(!s||typeof s.section_id!=='string'||!/^S\d{2}$/.test(s.section_id)||sectionIds.has(s.section_id)||
   !safe(s.heading,120)||!safe(s.text,600))return hold('invalid_section');
  sectionIds.add(s.section_id);
  // A supplied short section is a single chunk; preserve source version and heading.
  if(eligible)chunks.push({chunk_id:d.doc_id+':v'+d.version+':'+s.section_id,doc_id:d.doc_id,version:d.version,
    title:d.title,heading:s.heading,text:s.text,effective_from:d.effective_from,effective_to:d.effective_to});
 }
}
chunks.sort((a,b)=>a.chunk_id.localeCompare(b.chunk_id));
return [{json:{status:'SCOPED',request:{run_id:r.run_id,query:r.query,as_of:r.as_of,top_k:r.top_k},chunks,publication_permitted:false}}];
