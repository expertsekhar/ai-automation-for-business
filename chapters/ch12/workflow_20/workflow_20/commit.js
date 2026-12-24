if(s.status!=="RUNNING")return done();
const l=s.lead,st=s.state;
const o=st.owners.find(o=>o.tenant===l.tenant&&o.id===s.selected_owner);
if(!o||!o.active||o.region!==l.region||!o.segments.includes(l.size)||o.load>=o.capacity||
 st.assignments.some(a=>a.tenant===l.tenant&&a.lead_id===l.id)){
 stop("assignment_precondition_failed");return done();}
const a={tenant:l.tenant,lead_id:l.id,owner_id:o.id,fingerprint:s.fingerprint,score:s.score.points,policy_version:s.score.policy_version};
o.load++;st.assignments.push(a);
s.assignment=JSON.parse(JSON.stringify(a));
s.notification={channel:"INTERNAL_REVIEW_PREVIEW",lead_id:l.id,owner_id:o.id,score:s.score.points,sent:false};
s.status="SIMULATED_ASSIGNED";return done();
