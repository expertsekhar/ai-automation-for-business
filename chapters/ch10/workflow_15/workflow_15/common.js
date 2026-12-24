// Shared local teaching code. No external data, model or API calls.
const s = JSON.parse(JSON.stringify($input.first().json));
const done = () => [{json:s}];
function fail(reason){s.hold=reason;s.status="HOLD";s.publication_permitted=false;}
function validInt(v){return Number.isSafeInteger(v)&&v>=0;}
function validDate(v){
  return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&
    Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
}
function charge(role,n){
  if(s.hold)return false;
  if(!validInt(n)||!validInt(s.used)||s.used+n>s.request.budget_units){fail("budget_exhausted");return false;}
  s.used+=n;s.trace.push({role,units:n,used:s.used});return true;
}
function eligible(metric){
  return s.evidence.filter(e=>e.metric===metric&&e.tenant===s.request.tenant&&
    e.market===s.request.market&&e.status==="APPROVED"&&validDate(e.date)&&
    e.date<=s.request.as_of&&(Date.parse(s.request.as_of)-Date.parse(e.date))/86400000<=90&&
    validInt(e.value)&&typeof e.origin==="string"&&e.origin.trim())
    .sort((a,b)=>a.id.localeCompare(b.id));
}
const spec={demand:"qualified_leads",competitor:"competitor_count",risk:"onboarding_days"};
function worker(role){
  if(!charge(role,2))return;
  const e=eligible(spec[role]), values=[...new Set(e.map(a=>a.value))];
  const origins=[...new Set(e.map(a=>a.origin))];
  const status=values.length>1?"CONFLICT":(values.length===1&&origins.length>=2?"SUPPORTED":"INSUFFICIENT");
  s.results[role]={metric:spec[role],status,value:status==="SUPPORTED"?values[0]:null,citations:e.map(a=>a.id)};
}
