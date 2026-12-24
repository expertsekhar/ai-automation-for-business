s.draft=null;s.external_write_permitted=false;s.send_permitted=false;s.status="VALIDATED";s.reason=null;
const t=s.trusted??{},o=s.opportunity??{},st=s.state??{};
const str=x=>typeof x==="string"&&/^[A-Za-z][A-Za-z .'-]{0,59}$/.test(x);
if(!ident(t.tenant)||!date(t.as_of)||t.policy!=="FOLLOWUP-1"||o.tenant!==t.tenant||!ident(o.id)||!ident(o.owner_id)||!ident(o.contact_id)||!str(o.contact_name)||!str(o.company)||!integer(o.version)||o.version<1||!integer(o.followup_sequence)||o.followup_sequence<1||!date(o.due_date)||!date(o.last_contact)||age(t.as_of,o.last_contact)<0||!Array.isArray(s.owners)||!Array.isArray(s.permissions)||!Array.isArray(s.facts)||!Array.isArray(st.suppression)||!Array.isArray(st.drafts)){stop("invalid_scope_or_fixture");return done();}
if(o.stage!=="DEMO_COMPLETE"||o.next_action!=="TECHNICAL_REVIEW"){stop("ineligible_stage_or_action");return done();}
const owners=s.owners.filter(a=>a.tenant===t.tenant&&a.id===o.owner_id);
if(owners.length!==1||owners[0].active!==true){stop("owner_unavailable");return done();}
return done();
