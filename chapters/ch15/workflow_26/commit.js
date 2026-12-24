if(s.status!=="AGGREGATED")return done();const d=s.proposed;delete s.proposed;
const x=s.state.reports.filter(q=>q.tenant===d.tenant&&q.report_id===d.report_id),prior=x.filter(q=>q.revision===d.revision);
if(prior.length>1){hold("duplicate_state");return done();}
if(prior.length===1){if(JSON.stringify(prior[0])!==JSON.stringify(d)){hold("revision_conflict");return done();}s.status="REPLAY";return done();}
if(x.some(q=>q.brand_id!==d.brand_id||q.start!==d.start||q.end_exclusive!==d.end_exclusive||q.batch_version>d.batch_version)){hold("report_scope_conflict");return done();}
if(d.revision!==x.reduce((m,q)=>Math.max(m,q.revision),0)+1){hold("revision_sequence");return done();}
s.state.reports.push(d);s.report=d;s.status="SIMULATED_SENTIMENT_REPORT";
return done();
