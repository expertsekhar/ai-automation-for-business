if(s.status!=="AGGREGATED")return done();const d=s.proposed;delete s.proposed;
const a=s.state.reports.filter(x=>x.tenant===d.tenant&&x.report_id===d.report_id),prior=a.filter(x=>x.revision===d.revision);
if(prior.length>1){hold("duplicate_state");return done();}
if(prior.length===1){if(JSON.stringify(prior[0])!==JSON.stringify(d)){hold("revision_conflict");return done();}s.status="REPLAY";return done();}
if(a.some(x=>x.campaign_id!==d.campaign_id||x.start!==d.start||x.end_exclusive!==d.end_exclusive||x.snapshot_version>d.snapshot_version)){hold("report_scope_conflict");return done();}
if(d.revision!==a.reduce((m,x)=>Math.max(m,x.revision),0)+1){hold("revision_sequence");return done();}
s.state.reports.push(d);s.report=d;s.status="SIMULATED_DASHBOARD";return done();
