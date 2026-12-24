if(s.status!=="ELIGIBLE")return done();
const t=s.trusted,o=s.opportunity,c=s.candidate??{};
if(Object.keys(c).sort().join(",")!=="fact_id,template"||c.template!=="TECH_REVIEW"||!ident(c.fact_id)){stop("unapproved_candidate");return done();}
const facts=s.facts.filter(f=>f.tenant===t.tenant&&f.opportunity_id===o.id&&f.id===c.fact_id);
if(facts.length!==1||facts[0].verified!==true||facts[0].type!=="DEMO_COMPLETED"||!integer(facts[0].version)||facts[0].version<1||!date(facts[0].date)||age(t.as_of,facts[0].date)<0||age(t.as_of,facts[0].date)>30){stop("unverified_or_stale_fact");return done();}
const f=facts[0],k=[t.tenant,o.id,o.followup_sequence].join(":");
s.proposed={key:k,tenant:t.tenant,opportunity_id:o.id,opportunity_version:o.version,sequence:o.followup_sequence,owner_id:o.owner_id,contact_id:o.contact_id,policy:t.policy,fact_id:f.id,fact_version:f.version,due_date:o.due_date,subject:"Technical review for "+o.company,body:"Hi "+o.contact_name+", thanks for joining our demo on "+f.date+". Would a technical review be useful? Please let us know a convenient time. Regards, your account team.",status:"REVIEW_REQUIRED",sent:false};
s.status="DRAFTED";return done();
