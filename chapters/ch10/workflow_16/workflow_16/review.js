if(!charge("review",1))return done();
const t=s.technical,c=s.commercial,r=s.request;
if(!t||!c||!Array.isArray(t.lines)||!Array.isArray(c.lines)||t.lines.length!==r.lines.length||
 c.lines.length!==r.lines.length||c.currency!==r.currency||
 t.assumption!=="Serial delivery; subject to human scheduling review"||
 c.assumption!=="Excludes applicable taxes and travel"){fail("missing_or_invalid_draft");return done();}
let days=0,total=0;
for(let i=0;i<r.lines.length;i++){
 const l=r.lines[i],a=t.lines[i],b=c.lines[i],cs=catalogFor(l.sku),ps=priceFor(l.sku);
 if(cs.length!==1||ps.length!==1||!pos(cs[0].days)||!nonneg(ps[0].unit_minor)||
 !a||!b||a.sku!==l.sku||b.sku!==l.sku||a.qty!==l.qty||b.qty!==l.qty||
 a.description!==cs[0].description||a.citation!==cs[0].id||a.days!==cs[0].days*l.qty||
 b.citation!==ps[0].id||b.unit_minor!==ps[0].unit_minor||b.total_minor!==ps[0].unit_minor*l.qty||
 !pos(a.days)||!nonneg(b.total_minor)||!nonneg(days+a.days)||!nonneg(total+b.total_minor)){
 fail("unsupported_or_mismatched_line:"+l.sku);return done();}
 days+=a.days;total+=b.total_minor;
}
if(days!==t.days||total!==c.subtotal_minor){fail("aggregate_mismatch");return done();}
if(days>r.max_delivery_days){fail("delivery_cap_exceeded");return done();}
if(total>r.max_total_minor){fail("commercial_cap_exceeded");return done();}
s.status="READY_FOR_HUMAN_REVIEW";
s.proposal={id:r.id,client:r.client,scope:t.lines,schedule_days:days,
 pricing:c.lines,subtotal_minor:total,currency:c.currency,
 assumptions:[t.assumption,c.assumption],synthetic:true};
return done();
