// These states and authorizations are fixture assertions, not provider evidence.
const a=$input.all();
const hold=reason=>[{json:{status:'HOLD',reason,dispatch_permitted:false}}];
if(a.length!==1)return hold('expected_one_snapshot');
const x=a[0].json;
if(!x||x.complete!==true)return hold('incomplete_snapshot');
if(!Array.isArray(x.jobs)||x.jobs.length>1000||
 !Number.isInteger(x.max_attempts)||x.max_attempts<1||x.max_attempts>5||
 !Number.isInteger(x.base_delay_seconds)||x.base_delay_seconds<1||x.base_delay_seconds>60)
 return hold('invalid_policy');
const states=['CONFIRMED_SUCCESS','RETRYABLE_NO_EFFECT','PERMANENT_NO_EFFECT','UNKNOWN'];
const seen=new Set(),jobs=[];
for(const j of x.jobs){
 if(!j||typeof j.id!=='string'||!/^TX-\d{3,8}$/.test(j.id)||!states.includes(j.state)||
   !Number.isInteger(j.attempts)||j.attempts<0||j.attempts>100||
   typeof j.authorized!=='boolean'||!Array.isArray(j.script)||j.script.length>5||
   j.script.some(s=>!states.includes(s)))return hold('invalid_job');
 if(seen.has(j.id))return hold('duplicate_transaction');
 seen.add(j.id);
 jobs.push({id:j.id,state:j.state,attempts:j.attempts,authorized:j.authorized,script:j.script});
}
jobs.sort((a,b)=>a.id.localeCompare(b.id));
return [{json:{status:'CLASSIFIED',jobs,max_attempts:x.max_attempts,
 base_delay_seconds:x.base_delay_seconds,dispatch_permitted:false}}];
