if(s.status!=="EXTRACTED")return done();const d=s.proposed;delete s.proposed;
const a=s.state.summaries.filter(x=>x.tenant===d.tenant&&x.summary_id===d.summary_id),prior=a.filter(x=>x.revision===d.revision);
if(prior.length>1){hold("duplicate_state");return done();}
if(prior.length===1){if(JSON.stringify(prior[0])!==JSON.stringify(d)){hold("revision_conflict");return done();}s.status="REPLAY";return done();}
if(a.some(x=>x.application_id!==d.application_id||x.document_id!==d.document_id||x.document_version>d.document_version)){hold("summary_scope_conflict");return done();}
if(d.revision!==a.reduce((m,x)=>Math.max(m,x.revision),0)+1){hold("revision_sequence");return done();}
s.state.summaries.push(d);s.summary=d;s.status="SIMULATED_EVIDENCE_SUMMARY";return done();
