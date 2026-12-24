if(s.status!=="DRAFTED")return done();
const d=s.proposed;delete s.proposed;
const prior=s.state.drafts.filter(a=>a.key===d.key);
if(prior.length>1){stop("duplicate_state");return done();}
if(prior.length===1){
 if(JSON.stringify(prior[0])!==JSON.stringify(d)){stop("existing_draft_changed_review");return done();}
 s.status="REPLAY";return done();
}
s.state.drafts.push(d);s.draft=d;s.status="SIMULATED_DRAFT_CREATED";return done();
