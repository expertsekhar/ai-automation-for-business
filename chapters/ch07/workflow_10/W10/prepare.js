// Only synthetic email data; no attachment, real mailbox or API call.
const input=$input.all();
const hold=reason=>[{json:{status:'HOLD',reason,send_permitted:false}}];
if(input.length!==1)return hold('expected_single_snapshot');
const f=input[0].json;
if(!f||f.complete!==true)return hold('incomplete_snapshot');
if(f.prompt_version!=='email-evidence-v1'||!Array.isArray(f.cases)||f.cases.length>100)
 return hold('invalid_envelope');
const seen=new Set(),out=[];
const safeText=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
for(const item of f.cases){
 const e=item&&item.email,r=item&&item.mock_response;
 if(!e||typeof e.message_id!=='string'||!/^M-\d{3,8}$/.test(e.message_id))return hold('invalid_message_id');
 if(seen.has(e.message_id))return hold('duplicate_message_id');
 seen.add(e.message_id);
 if(!safeText(e.subject,200)||!Array.isArray(e.lines)||e.lines.length<1||e.lines.length>20)
  return hold('invalid_email');
 const ids=new Set();
 for(const l of e.lines){
   if(!l||typeof l.id!=='string'||!/^L\d{2}$/.test(l.id)||ids.has(l.id)||!safeText(l.text,500))
    return hold('invalid_line');
   ids.add(l.id);
 }
 if(!r||!['OK','REFUSAL','INCOMPLETE','ERROR'].includes(r.status)||
  (r.status==='OK'&&(typeof r.raw!=='string'||r.raw.length>4000))||
  (r.status!=='OK'&&r.raw!==null))return hold('invalid_mock_envelope');
 // Narrow illustrative marker detection; not a comprehensive security classifier.
 const flagged=/ignore\s+(all\s+)?(previous|prior)\s+instructions|api\s+key|system\s+prompt/i.test([e.subject,...e.lines.map(l=>l.text)].join(' '));
 out.push({email:{message_id:e.message_id,subject:e.subject,lines:e.lines.map(l=>({id:l.id,text:l.text}))},
    flagged,mock_response:{status:r.status,raw:r.raw}});
}
out.sort((a,b)=>a.email.message_id.localeCompare(b.email.message_id));
return [{json:{status:'PREPARED',prompt_version:f.prompt_version,cases:out,send_permitted:false}}];
