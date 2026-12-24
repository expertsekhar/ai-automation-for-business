if(s.status!=="VALIDATED")return done();
const t=s.trusted,r=s.request,a=s.authorization,c=s.candidate,p=s.panel;
const ids=p.members.map(m=>m.id).sort();
const overlap=(a,b,c,d)=>Date.parse(a)<Date.parse(d)&&Date.parse(c)<Date.parse(b);
let chosen=null;
for(const start of c.preferred_slots){
 if(day(start,t.as_of)<1||day(start,t.as_of)>14)continue;
 const end=new Date(Date.parse(start)+r.duration_min*60000).toISOString().replace(".000Z","Z");
 if(Date.parse(end)>Date.parse(a.expires))continue;
 if(!p.members.every(m=>m.available.some(x=>Date.parse(x.start)<=Date.parse(start)&&Date.parse(x.end)>=Date.parse(end))&&!m.busy.some(x=>overlap(start,end,x.start,x.end))))continue;
 if(s.state.drafts.some(x=>x.tenant===t.tenant&&x.interview_id!==r.interview_id&&(x.application_id===r.application_id||x.panel_ids.some(q=>ids.includes(q)))&&overlap(start,end,x.start,x.end)))continue;
 chosen={start,end};break;
}
if(!chosen){hold("no_mutual_slot_manual_coordination");return done();}
s.proposed={key:[t.tenant,r.interview_id,r.revision].join(":"),tenant:t.tenant,interview_id:r.interview_id,revision:r.revision,application_id:r.application_id,requisition_id:r.requisition_id,round:r.round,authorization_version:a.version,availability_version:c.version,panel_snapshot_id:p.snapshot_id,panel_snapshot_version:p.version,panel_ids:ids,start:chosen.start,end:chosen.end,policy:t.policy,subject:"Proposed interview time",body:"We would like to propose a technical discussion from "+chosen.start+" to "+chosen.end+". Please confirm the time or request an alternative or accessible arrangement through the recruitment team. This is a proposed time, not a confirmed booking.",status:"REVIEW_REQUIRED",booked:false,sent:false};
s.status="PLANNED";return done();
