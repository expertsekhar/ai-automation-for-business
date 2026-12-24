const r=$input.all()[0].json;
if(r.status!=='SIMULATION_COMPLETE')return [{json:r}];
const counts={NO_ACTION:0,RECOVERED:0,ESCALATE:0,RECONCILE:0};
let simulated_attempts=0;
for(const j of r.results){counts[j.outcome]++;simulated_attempts+=j.simulated_attempts.length;}
return [{json:{...r,summary:{transactions:r.results.length,counts,simulated_attempts},dispatch_permitted:false}}];
