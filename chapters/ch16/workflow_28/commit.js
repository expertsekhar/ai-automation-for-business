if(s.status!=="PLANNED")return done();const d=s.proposed;delete s.proposed;
const a=s.state.drafts.filter(x=>x.tenant===d.tenant&&x.interview_id===d.interview_id),prior=a.filter(x=>x.revision===d.revision);
if(prior.length>1){hold("duplicate_state");return done();}
if(prior.length===1){if(JSON.stringify(prior[0])!==JSON.stringify(d)){hold("revision_conflict");return done();}s.status="REPLAY";return done();}
if(a.some(x=>x.application_id!==d.application_id||x.requisition_id!==d.requisition_id||x.round!==d.round||x.authorization_version>d.authorization_version||x.availability_version>d.availability_version||x.panel_snapshot_version>d.panel_snapshot_version)){hold("interview_scope_conflict");return done();}
if(d.revision!==a.reduce((m,x)=>Math.max(m,x.revision),0)+1){hold("revision_sequence");return done();}
s.state.drafts.push(d);s.draft=d;s.status="SIMULATED_INTERVIEW_DRAFT";return done();
