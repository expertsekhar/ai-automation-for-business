const x=$input.all()[0].json;
if(x.status!=='CLASSIFIED')return [{json:x}];
const results=[];
for(const j of x.jobs){
 let state=j.state, attempts=j.attempts, index=0, outcome, reason;
 const simulated_attempts=[];
 while(true){
  if(state==='CONFIRMED_SUCCESS'){outcome=simulated_attempts.length?'RECOVERED':'NO_ACTION';reason='confirmed_success';break;}
  if(state==='UNKNOWN'){outcome='RECONCILE';reason='unknown_effect';break;}
  if(state==='PERMANENT_NO_EFFECT'){outcome='ESCALATE';reason='permanent_failure';break;}
  if(!j.authorized){outcome='ESCALATE';reason='not_authorized';break;}
  if(attempts>=x.max_attempts){outcome='ESCALATE';reason='attempt_limit';break;}
  if(index>=j.script.length){outcome='ESCALATE';reason='simulation_script_exhausted';break;}
  const delay=x.base_delay_seconds*2**Math.max(0,attempts-1);
  state=j.script[index++];attempts++;
  simulated_attempts.push({attempt:attempts,planned_delay_seconds:delay,response:state});
 }
 results.push({id:j.id,outcome,reason,prior_attempts:j.attempts,
   total_attempts:attempts,simulated_attempts});
}
return [{json:{status:'SIMULATION_COMPLETE',results,dispatch_permitted:false}}];
