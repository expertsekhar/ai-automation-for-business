s.status="VALIDATED";s.reason=null;s.package=null;s.publish_permitted=false;s.send_permitted=false;s.external_write_permitted=false;
const t=s.trusted??{},b=s.brief??{},g=s.brand??{},r=s.request??{};
if(!id(t.tenant)||!date(t.as_of)||t.policy!=="EDITORIAL-1"||b.tenant!==t.tenant||g.tenant!==t.tenant||r.tenant!==t.tenant||!id(b.id)||!id(b.brand_id)||g.id!==b.brand_id||r.brief_id!==b.id||!version(b.version)||r.brief_version!==b.version||!version(g.version)||!id(r.article_id)||!version(r.revision)||!text(b.audience,60)||!text(g.name,50)||g.voice!=="PRACTICAL"||g.site!=="https://northstar.example"||typeof b.keyword!=="string"||!/^[a-z]+(?: [a-z]+){1,3}$/.test(b.keyword)||b.keyword.length>40||typeof b.slug!=="string"||b.slug!==b.keyword.replace(/ /g,"-")||!Array.isArray(s.facts)||!Array.isArray(s.state?.packages)){hold("invalid_scope_or_fixture");return done();}
if(!["workflow checklist","process checklist","automation checklist"].includes(b.keyword)){hold("unsupported_topic");return done();}
if(b.status!=="APPROVED"||b.intent!=="INFORMATIONAL"){hold("brief_not_approved_or_intent");return done();}
return done();
