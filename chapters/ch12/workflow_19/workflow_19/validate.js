s.status="RUNNING";s.outreach_permitted=false;s.external_write_permitted=false;s.notification=null;s.contact=null;
const e=s.event,t=s.trusted,st=s.state;
if(!e||!t||!st||!ident(t.tenant)||!date(t.as_of)||!Array.isArray(t.allowed_sources)||!Array.isArray(s.permissions)||!Array.isArray(s.directory)||
 !Array.isArray(st.contacts)||!Array.isArray(st.events)||!Array.isArray(st.suppression)){
 stop("invalid_fixture");return done();}
if(!ident(e.id)||e.tenant!==t.tenant||!t.allowed_sources.includes(e.source)||
 e.purpose!=="SALES_INQUIRY"||!date(e.submitted)||age(t.as_of,e.submitted)<0||age(t.as_of,e.submitted)>30){
 stop("invalid_or_unauthorized_capture");return done();}
const mail=email(e.email),dom=domain(e.company_domain);
if(!safeEmail(mail)||!safeDomain(dom)||mail.split("@")[1]!==dom){stop("invalid_or_mismatched_email_domain");return done();}
if(st.contacts.some(c=>!ident(c.id)||!ident(c.tenant)||!safeEmail(c.email)||c.email!==email(c.email)||typeof c.suppressed!=="boolean")||
 st.events.some(x=>!ident(x.tenant)||!ident(x.id)||typeof x.fingerprint!=="string"||!ident(x.contact_id))||
 st.suppression.some(x=>!ident(x.tenant)||!safeEmail(x.email))||
 new Set(st.contacts.map(c=>c.tenant+"|"+c.email)).size!==st.contacts.length||
 new Set(st.contacts.map(c=>c.tenant+"|"+c.id)).size!==st.contacts.length||
 new Set(st.events.map(x=>x.tenant+"|"+x.id)).size!==st.events.length){
 stop("invalid_or_duplicate_state");return done();}
s.normalized={id:e.id,tenant:t.tenant,source:e.source,email:mail,company_domain:dom,submitted:e.submitted,purpose:e.purpose};
s.fingerprint=JSON.stringify(s.normalized);
return done();
