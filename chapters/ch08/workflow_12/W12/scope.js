const a=$input.all(),hold=reason=>[{json:{status:'HOLD',reason,share_permitted:false}}];
if(a.length!==1)return hold('expected_one_snapshot');
const x=a[0].json,r=x&&x.request;
const id=(v,p)=>typeof v==='string'&&new RegExp('^'+p+'-\\d{2,8}$').test(v);
const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
if(!x||x.complete!==true)return hold('incomplete_snapshot');
if(!r||!id(r.run_id,'R')||r.principal!=='EXEC-01'||!id(r.meeting_id,'MT')||!day(r.as_of)||
 !Number.isInteger(r.max_refs)||r.max_refs<1||r.max_refs>5)return hold('invalid_request');
if(!Array.isArray(x.meetings)||!Array.isArray(x.sources)||x.meetings.length>50||x.sources.length>100)return hold('invalid_source');
const seen=new Set();let meeting=null;const evidence=[];
for(const m of x.meetings){
 if(!m||!id(m.id,'MT')||!id(m.owner,'EXEC')||!day(m.date)||!text(m.title,200)||!Array.isArray(m.participants)||
  m.participants.length>20||m.participants.some(v=>!text(v,100)))return hold('invalid_meeting');
 if(seen.has(m.id))return hold('duplicate_source_id');seen.add(m.id);
 if(m.id===r.meeting_id&&m.owner===r.principal)meeting={id:m.id,date:m.date,title:m.title,participants:m.participants};
}
if(!meeting)return hold('meeting_not_authorized_or_missing');
if(meeting.date<r.as_of)return hold('meeting_before_as_of');
for(const s of x.sources){
 if(!s||!id(s.id,'N')||!id(s.owner,'EXEC')||!id(s.meeting_id,'MT')||!day(s.date)||
 !['STATUS','RISK','DECISION','ACTION'].includes(s.kind)||!text(s.text,500))return hold('invalid_note');
 if(seen.has(s.id))return hold('duplicate_source_id');seen.add(s.id);
 if(s.owner===r.principal&&s.meeting_id===r.meeting_id&&s.date<=r.as_of)
  evidence.push({id:s.id,date:s.date,kind:s.kind,text:s.text});
}
evidence.sort((a,b)=>a.id.localeCompare(b.id));
return [{json:{status:'SCOPED',request:{run_id:r.run_id,meeting_id:r.meeting_id,as_of:r.as_of,max_refs:r.max_refs},
 meeting,evidence,mock_candidate:x.mock_candidate,share_permitted:false}}];
