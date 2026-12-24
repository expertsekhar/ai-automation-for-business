// Plan only. Output proposed fields and reasons, never write a CRM record.
const input=$input.all();
const hold=reason=>[{json:{status:'HOLD',reason,writes:0}}];
if(input.length!==1)return hold('expected_one_snapshot');
const x=input[0].json;
if(x.status==='HOLD')return [{json:x}];
if(x.status!=='VALIDATED')return hold('invalid_stage');
const norm=r=>{
  if(!r||typeof r.contact_id!=='string'||!/^C-\d{3,8}$/.test(r.contact_id)||
     !Number.isSafeInteger(r.revision)||r.revision<1||
     typeof r.name!=='string'||r.name.trim().length<1||r.name.length>100||
     typeof r.email!=='string'||r.email.length>120||
     !/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.test$/i.test(r.email.trim())||
     typeof r.active!=='boolean')return null;
  return {contact_id:r.contact_id,revision:r.revision,name:r.name.trim(),
          email:r.email.trim().toLowerCase(),active:r.active};
};
const source=new Map(),target=new Map();
let duplicates=0;
for(const r of x.source){
  const v=norm(r);
  if(!v)return hold('invalid_source_contact');
  if(source.has(v.contact_id)){
    if(JSON.stringify(v)!==JSON.stringify(source.get(v.contact_id)))
      return hold('source_identity_conflict');
    duplicates++;continue;
  }
  source.set(v.contact_id,v);
}
for(const r of x.target){
  const v=norm(r);
  if(!v)return hold('invalid_target_contact');
  if(target.has(v.contact_id))return hold('duplicate_target_identity');
  target.set(v.contact_id,v);
}
const emailOwners=new Map();
for(const v of [...source.values(),...target.values()]){
  if(!emailOwners.has(v.email))emailOwners.set(v.email,new Set());
  emailOwners.get(v.email).add(v.contact_id);
}
const rows=[];
for(const v of source.values()){
  const old=target.get(v.contact_id);
  let action,reason;
  if(!v.active){action='REVIEW';reason='inactive_source';}
  else if(emailOwners.get(v.email).size>1){action='REVIEW';reason='email_collision';}
  else if(!old){action='CREATE';reason='new_identity';}
  else if(v.revision<old.revision){action='REVIEW';reason='stale_revision';}
  else if(v.revision===old.revision){
    if(JSON.stringify(v)===JSON.stringify(old)){action='NO_CHANGE';reason='same_revision_payload';}
    else {action='REVIEW';reason='revision_conflict';}
  }else{action='UPDATE';reason='newer_revision';}
  const row={contact_id:v.contact_id,action,reason};
  if(action==='CREATE'||action==='UPDATE'){
    row.proposed=v;
    row.expected_revision=old?old.revision:null;
    row.operation_key=v.contact_id+':'+v.revision;
  }
  rows.push(row);
}
const counts={CREATE:0,UPDATE:0,NO_CHANGE:0,REVIEW:0};
for(const r of rows)counts[r.action]++;
return [{json:{status:'PREVIEW_READY',page_count:x.page_count,source_rows:x.source.length,duplicates,
  unique_contacts:source.size,counts,rows,writes:0}}];
