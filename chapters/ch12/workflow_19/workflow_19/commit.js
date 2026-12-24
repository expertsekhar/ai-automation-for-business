if(s.status!=="RUNNING")return done();
const e=s.normalized,st=s.state;
const existing=st.contacts.find(c=>c.tenant===e.tenant&&c.email===e.email);
if(existing&&existing.company_domain!==e.company_domain){stop("existing_company_conflict");return done();}
const id=existing?existing.id:"L-"+e.id;
if(!existing&&st.contacts.some(c=>c.tenant===e.tenant&&c.id===id)){stop("contact_id_conflict");return done();}
const patch={id,tenant:e.tenant,email:e.email,company_domain:e.company_domain,last_event_id:e.id,
 source:e.source,permission_id:s.permission_id,enrichment:s.enrichment,owner:existing?existing.owner??null:null,suppressed:false};
// Never replace an existing owner or other fields managed by CRM.
if(existing)Object.assign(existing,patch);else st.contacts.push(patch);
st.events.push({tenant:e.tenant,id:e.id,fingerprint:s.fingerprint,contact_id:id});
s.contact=JSON.parse(JSON.stringify(existing||patch));
s.status=existing?"SIMULATED_UPDATED":"SIMULATED_CREATED";
return done();
