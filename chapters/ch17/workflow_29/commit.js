if(s.status!=="PENDING")return emit();
const hold=r=>{s.status="HOLD";s.reason=r;delete s.proposed;return emit();};
const p=s.proposed,r=s.request,prev=s.state.journeys.filter(j=>j.tenant===r.tenant&&j.journey_id===r.journey_id);
if(prev.some(j=>j.employee_id!==r.employee_id))return hold("employee_scope_conflict");
if(new Set(prev.map(j=>j.revision)).size!==prev.length)return hold("duplicate_state");
if(prev.map(j=>j.revision).sort((a,b)=>a-b).some((v,i)=>v!==i+1))return hold("invalid_revision_history");
const existing=prev.find(j=>j.revision===r.revision);
if(existing){if(!same(existing,p))return hold("revision_conflict");s.status="REPLAY";delete s.proposed;return emit();}
const last=Math.max(0,...prev.map(j=>j.revision));
if(r.revision!==last+1)return hold("revision_sequence");
s.state.journeys.push(p);s.draft=p;s.status="SIMULATED_ONBOARDING_DRAFT";delete s.proposed;
return emit();
