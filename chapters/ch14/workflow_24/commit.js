if(s.status!=="DRAFTED")return done();
const d=s.proposed;delete s.proposed;
const a=s.state.packages.filter(x=>x.tenant===d.tenant&&x.article_id===d.article_id);
const prior=a.filter(x=>x.revision===d.revision);
if(prior.length>1){hold("duplicate_state");return done();}
if(prior.length===1){
 if(JSON.stringify(prior[0])!==JSON.stringify(d)){hold("revision_conflict");return done();}
 s.status="REPLAY";return done();
}
if(a.some(x=>x.brief_id!==d.brief_id||x.brief_version>d.brief_version)){hold("article_scope_conflict");return done();}
if(d.revision!==a.reduce((m,x)=>Math.max(m,x.revision),0)+1){hold("revision_sequence");return done();}
if(s.state.packages.some(x=>x.tenant===d.tenant&&x.brand_id===d.brand_id&&x.slug===d.slug&&x.article_id!==d.article_id)){hold("slug_collision");return done();}
s.state.packages.push(d);s.package=d;s.status="SIMULATED_EDITORIAL_PACKAGE";return done();
