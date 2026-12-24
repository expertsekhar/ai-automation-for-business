const s=JSON.parse(JSON.stringify($input.first().json));
const done=()=>[{json:s}];
function fail(reason){s.hold=reason;s.status="HOLD";s.send_permitted=false;}
function nonneg(n){return Number.isSafeInteger(n)&&n>=0;}
function pos(n){return nonneg(n)&&n>0;}
function charge(role,n){
 if(s.hold)return false;
 if(!nonneg(s.used)||!nonneg(n)||s.used+n>s.request.budget_units){fail("budget_exhausted");return false;}
 s.used+=n;s.trace.push({role,units:n,used:s.used});return true;
}
function catalogFor(sku){
 return s.catalog.filter(c=>c.sku===sku&&c.tenant===s.request.tenant&&c.status==="APPROVED");
}
function priceFor(sku){
 return s.prices.filter(c=>c.sku===sku&&c.tenant===s.request.tenant&&c.status==="APPROVED"&&c.currency===s.request.currency);
}
