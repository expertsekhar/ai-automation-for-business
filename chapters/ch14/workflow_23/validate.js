s.status="VALIDATED";s.reason=null;s.draft=null;s.publish_permitted=false;s.external_write_permitted=false;
const t=s.trusted??{},b=s.brief??{},g=s.brand??{},r=s.request??{};
if(!id(t.tenant)||!utc(t.as_of)||t.policy!=="SOCIAL-1"||b.tenant!==t.tenant||g.tenant!==t.tenant||r.tenant!==t.tenant||!id(b.id)||!id(b.brand_id)||g.id!==b.brand_id||r.brief_id!==b.id||!version(b.version)||r.brief_version!==b.version||!version(g.version)||!id(r.post_id)||!version(r.revision)||!text(b.audience,60)||!text(b.topic,60)||!text(g.name,50)||g.voice!=="PRACTICAL"||!Array.isArray(g.channels)||!Array.isArray(s.facts)||!Array.isArray(s.state?.calendar)){hold("invalid_scope_or_fixture");return done();}
if(b.status!=="APPROVED"){hold("brief_not_approved");return done();}
if(!["SOCIAL_A","SOCIAL_B"].includes(r.channel)||!g.channels.includes(r.channel)){hold("channel_not_allowed");return done();}
if(!utc(r.slot)||day(r.slot,t.as_of)<=0||day(r.slot,t.as_of)>30){hold("slot_outside_window");return done();}
return done();
