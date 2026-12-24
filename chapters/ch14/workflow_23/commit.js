if(s.status!=="DRAFTED")return done();
const d=s.proposed;delete s.proposed;
const a=s.state.calendar.filter(x=>x.tenant===d.tenant&&x.post_id===d.post_id);
const prior=a.filter(x=>x.revision===d.revision);
if(prior.length>1){hold("duplicate_state");return done();}
if(prior.length===1){
 if(JSON.stringify(prior[0])!==JSON.stringify(d)){hold("revision_conflict");return done();}
 s.status="REPLAY";return done();
}
if(a.some(x=>x.brief_id!==d.brief_id||x.brief_version>d.brief_version)){hold("post_scope_conflict");return done();}
if(d.revision!==a.reduce((m,x)=>Math.max(m,x.revision),0)+1){hold("revision_sequence");return done();}
if(s.state.calendar.some(x=>x.tenant===d.tenant&&x.brand_id===d.brand_id&&x.channel===d.channel&&x.slot===d.slot&&x.post_id!==d.post_id)){hold("slot_collision");return done();}
s.state.calendar.push(d);s.draft=d;s.status="SIMULATED_CALENDAR_DRAFT";return done();
