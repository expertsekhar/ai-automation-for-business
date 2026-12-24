const s=JSON.parse(JSON.stringify($input.first().json));
const done=()=>[{json:s}];
const stop=(reason)=>{s.status="HOLD";s.reason=reason;};
const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const age=(a,b)=>(Date.parse(a)-Date.parse(b))/86400000;
const ident=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const integer=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000;
