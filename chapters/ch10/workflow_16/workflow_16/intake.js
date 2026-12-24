s.used=0;s.trace=[];s.status="RUNNING";s.hold=null;s.send_permitted=false;
const r=s.request;
const validRows=a=>Array.isArray(a)&&a.every(e=>e&&typeof e.id==="string"&&e.id.trim())&&new Set(a.map(e=>e.id)).size===a.length;
if(!r||!["id","tenant","client","currency"].every(k=>typeof r[k]==="string"&&r[k].trim())||
 !nonneg(r.budget_units)||!pos(r.max_delivery_days)||!nonneg(r.max_total_minor)||
 !Array.isArray(r.lines)||!r.lines.length||r.lines.length>20||
 r.lines.some(l=>!l||typeof l.sku!=="string"||!l.sku.trim()||!pos(l.qty)||l.qty>100)||
 new Set(r.lines.map(l=>l.sku)).size!==r.lines.length||!validRows(s.catalog)||!validRows(s.prices))fail("invalid_request_or_reference");
return done();
