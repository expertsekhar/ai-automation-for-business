if(s.status!=="RUNNING")return done();
const e=s.normalized,t=s.trusted,st=s.state;
if(st.suppression.some(x=>x.tenant===e.tenant&&x.email===e.email)||st.contacts.some(c=>c.tenant===e.tenant&&c.email===e.email&&c.suppressed)){
 stop("suppressed");return done();}
const matches=s.permissions.filter(p=>p.tenant===e.tenant&&p.event_id===e.id&&p.email===e.email&&p.purpose===e.purpose);
if(matches.length!==1||!ident(matches[0].id)||matches[0].status!=="ALLOWED"||!date(matches[0].recorded)||!date(matches[0].expires)||
 matches[0].recorded<e.submitted||matches[0].recorded>t.as_of||matches[0].expires<=t.as_of){
 stop("permission_missing_invalid_or_expired");return done();}
s.permission_id=matches[0].id;
const prior=st.events.find(x=>x.tenant===e.tenant&&x.id===e.id);
if(prior){
 if(prior.fingerprint!==s.fingerprint){stop("event_id_conflict");return done();}
 const c=st.contacts.find(x=>x.tenant===e.tenant&&x.id===prior.contact_id&&x.email===e.email);
 if(!c){stop("ledger_contact_missing");return done();}
 s.status="REPLAY";s.contact=JSON.parse(JSON.stringify(c));return done();
}
return done();
