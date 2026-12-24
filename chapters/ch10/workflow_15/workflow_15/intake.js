s.used=0;s.trace=[];s.results={};s.status="RUNNING";s.hold=null;s.publication_permitted=false;
const r=s.request;
if(!r||typeof r.id!=="string"||!r.id.trim()||typeof r.tenant!=="string"||!r.tenant.trim()||
   typeof r.market!=="string"||!r.market.trim()||!validDate(r.as_of)||!validInt(r.budget_units)||
   !Array.isArray(s.evidence)||s.evidence.some(e=>!e||typeof e.id!=="string"||!e.id.trim())||
   new Set(s.evidence.map(e=>e.id)).size!==s.evidence.length)fail("invalid_request_or_evidence");
return done();
