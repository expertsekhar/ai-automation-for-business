const s=structuredClone($input.first().json);
const obj=x=>x!==null && typeof x==="object" && !Array.isArray(x);
const id=x=>typeof x==="string" && /^[A-Z0-9-]{1,40}$/.test(x);
const integer=x=>Number.isSafeInteger(x)&&x>0;
const iso=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().replace(".000Z","Z")===x;
const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&iso(x+"T00:00:00Z");
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const emit=()=>[{json:s}];
