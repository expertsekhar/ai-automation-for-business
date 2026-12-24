if(s.status!=="DRAFTED")return done();
const d=s.proposed;delete s.proposed;
const siblings=s.state.quotes.filter(q=>q.tenant===d.tenant&&q.quote_id===d.quote_id);
const prior=siblings.filter(q=>q.revision===d.revision);
if(prior.length>1){stop("duplicate_state");return done();}
if(prior.length===1){
 if(JSON.stringify(prior[0])!==JSON.stringify(d)){stop("revision_conflict");return done();}
 s.status="REPLAY";return done();
}
if(siblings.some(q=>q.opportunity_id!==d.opportunity_id||q.opportunity_version>d.opportunity_version)){stop("quote_scope_conflict");return done();}
const max=siblings.reduce((a,q)=>Math.max(a,q.revision),0);
if(d.revision!==max+1){stop("revision_sequence");return done();}
s.state.quotes.push(d);s.quote=d;s.status="SIMULATED_QUOTE_CREATED";return done();
