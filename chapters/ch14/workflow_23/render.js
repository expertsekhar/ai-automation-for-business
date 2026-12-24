if(s.status!=="VALIDATED")return done();
const t=s.trusted,b=s.brief,g=s.brand,r=s.request,c=s.candidate??{};
if(Object.keys(c).sort().join(",")!=="fact_id,template"||c.template!=="PRACTICAL_TIP"||!id(c.fact_id)){hold("unapproved_candidate");return done();}
const fs=s.facts.filter(f=>f.tenant===t.tenant&&f.brief_id===b.id&&f.id===c.fact_id);
if(fs.length!==1||fs[0].type!=="TIP"||fs[0].verified!==true||!version(fs[0].version)||!text(fs[0].text,160)||!date(fs[0].valid_until)||day(fs[0].valid_until,r.slot.slice(0,10))<=0){hold("fact_invalid_or_expired");return done();}
const f=fs[0],body=r.channel==="SOCIAL_A"?g.name+" tip for "+b.audience.toLowerCase()+": "+f.text+" Start with one workflow.":b.topic+": "+f.text+" - "+g.name;
const limits={SOCIAL_A:220,SOCIAL_B:160};
if(body.length>limits[r.channel]){hold("content_length_exceeded");return done();}
s.proposed={key:[t.tenant,r.post_id,r.revision].join(":"),tenant:t.tenant,post_id:r.post_id,revision:r.revision,brief_id:b.id,brief_version:b.version,brand_id:g.id,brand_version:g.version,channel:r.channel,slot:r.slot,fact_id:f.id,fact_version:f.version,policy:t.policy,body,status:"REVIEW_REQUIRED",published:false};
s.status="DRAFTED";return done();
