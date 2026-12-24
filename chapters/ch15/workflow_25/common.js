const s=JSON.parse(JSON.stringify($input.first().json));
const done=()=>[{json:s}];
const hold=r=>{s.status="HOLD";s.reason=r;};
const id=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,60}$/.test(x);
const version=x=>Number.isSafeInteger(x)&&x>0&&x<=100000;
const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const utc=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().replace(".000Z","Z")===x;
const day=(a,b)=>(Date.parse(a)-Date.parse(b))/86400000;
const text=(x,n)=>typeof x==="string"&&x.length>=1&&x.length<=n&&/^[A-Za-z0-9][A-Za-z0-9 ,.!?;()'-]*$/.test(x);
