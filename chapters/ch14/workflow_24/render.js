if(s.status!=="VALIDATED")return done();
const t=s.trusted,b=s.brief,g=s.brand,c=s.candidate??{},r=s.request;
if(Object.keys(c).sort().join(",")!=="fact_ids,format"||c.format!=="HOW_TO"||!Array.isArray(c.fact_ids)||c.fact_ids.length!==2||!c.fact_ids.every(id)||new Set(c.fact_ids).size!==2){hold("unapproved_candidate");return done();}
const fs=[];
for(let i=0;i<2;i++){
 const a=s.facts.filter(f=>f.tenant===t.tenant&&f.brief_id===b.id&&f.id===c.fact_ids[i]);
 if(a.length!==1||a[0].kind!==["MAP","TEST"][i]||a[0].verified!==true||!version(a[0].version)||!text(a[0].text,180)||!date(a[0].valid_until)||day(a[0].valid_until,t.as_of)<=0){hold("fact_invalid_or_expired");return done();}
 fs.push(a[0]);
}
const k=b.keyword[0].toUpperCase()+b.keyword.slice(1);
const url=g.site+"/blog/"+b.slug;
const title=k+": a practical guide";
const description="Use this "+b.keyword+" to map process ownership and test exception paths before release.";
const blog="# "+title+"\n\nFor "+b.audience.toLowerCase()+", start with a small process.\n\n## Map the process\n"+fs[0].text+"\n\n## Test exceptions\n"+fs[1].text+"\n\nAsk the process owner to review the results before deployment.";
const email={subject:k+": two practical steps",body:"This edition from "+g.name+" focuses on a "+b.keyword+". "+fs[0].text+" "+fs[1].text+"\n\nProposed article link: "+url,article_url:url,sent:false};
if(title.length>70||description.length>160||email.subject.length>70||!blog.toLowerCase().includes(b.keyword)){hold("editorial_check_failed");return done();}
s.proposed={key:[t.tenant,r.article_id,r.revision].join(":"),tenant:t.tenant,article_id:r.article_id,revision:r.revision,brief_id:b.id,brief_version:b.version,brand_id:g.id,brand_version:g.version,keyword:b.keyword,slug:b.slug,policy:t.policy,facts:fs.map(f=>({id:f.id,version:f.version})),seo:{title,description,proposed_url:url},blog,email,status:"REVIEW_REQUIRED",published:false};
s.status="DRAFTED";return done();
