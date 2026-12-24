s.status="RUNNING";s.score=null;s.assignment=null;s.notification=null;s.outreach_permitted=false;s.external_write_permitted=false;
const l=s.lead,t=s.trusted,st=s.state;
if(!l||!t||!st||!ident(t.tenant)||!date(t.as_of)||t.policy_version!=="SCORE-1"||!ident(l.id)||l.tenant!==t.tenant||!integer(l.version)||l.version<1||
 !Array.isArray(s.permissions)||!Array.isArray(st.owners)||!Array.isArray(st.assignments)||!Array.isArray(st.suppression)){
 stop("invalid_scope_or_fixture");return done();}
if(st.owners.some(o=>!ident(o.id)||!ident(o.tenant)||typeof o.active!=="boolean"||!integer(o.load)||!integer(o.capacity)||o.load>o.capacity||
 !["EAST","WEST","OTHER"].includes(o.region)||!Array.isArray(o.segments)||o.segments.some(q=>!["SMALL","MID","LARGE"].includes(q)))||
 st.assignments.some(a=>!ident(a.tenant)||!ident(a.lead_id)||!ident(a.owner_id)||typeof a.fingerprint!=="string")||
 st.suppression.some(a=>!ident(a.tenant)||!ident(a.lead_id))||
 new Set(st.owners.map(o=>o.tenant+"|"+o.id)).size!==st.owners.length||
 new Set(st.assignments.map(a=>a.tenant+"|"+a.lead_id)).size!==st.assignments.length){
 stop("invalid_or_duplicate_state");return done();}
if(st.suppression.some(a=>a.tenant===l.tenant&&a.lead_id===l.id)){stop("suppressed");return done();}
const ps=s.permissions.filter(p=>p.tenant===l.tenant&&p.lead_id===l.id&&p.purpose==="SALES_ROUTING");
if(ps.length!==1||ps[0].status!=="ALLOWED"||!date(ps[0].expires)||ps[0].expires<=t.as_of){stop("permission_missing_invalid_or_expired");return done();}
if(l.enrichment_status!=="VERIFIED"||!["SOFTWARE","MANUFACTURING","OTHER"].includes(l.industry)||
 !["SMALL","MID","LARGE"].includes(l.size)||!["EAST","WEST","OTHER"].includes(l.region)||
 !["DEMO_REQUEST","WEBINAR","NONE"].includes(l.intent)||!date(l.event_date)||age(t.as_of,l.event_date)<0||age(t.as_of,l.event_date)>30){
 stop("unknown_or_stale_features");return done();}
s.fingerprint=JSON.stringify({id:l.id,tenant:l.tenant,version:l.version,industry:l.industry,size:l.size,region:l.region,intent:l.intent,event_date:l.event_date,enrichment_status:l.enrichment_status,policy_version:t.policy_version});
const prior=st.assignments.find(a=>a.tenant===l.tenant&&a.lead_id===l.id);
if(prior){
 if(prior.fingerprint!==s.fingerprint){stop("existing_assignment_review");return done();}
 const owner=st.owners.find(o=>o.tenant===l.tenant&&o.id===prior.owner_id);
 if(!owner||!owner.active||owner.region!==l.region||!owner.segments.includes(l.size)){stop("existing_owner_review");return done();}
 s.status="REPLAY";s.assignment=JSON.parse(JSON.stringify(prior));return done();
}
return done();
