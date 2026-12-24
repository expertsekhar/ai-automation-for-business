if(!charge("commercial",2))return done();
let lines=[],subtotal=0;
for(const l of s.request.lines){
 const p=priceFor(l.sku);
 if(p.length!==1||!nonneg(p[0].unit_minor)){fail("price_missing_or_ambiguous:"+l.sku);return done();}
 const total=p[0].unit_minor*l.qty;
 if(!nonneg(total)||!nonneg(subtotal+total)){fail("price_overflow");return done();}
 subtotal+=total;lines.push({sku:l.sku,qty:l.qty,unit_minor:p[0].unit_minor,total_minor:total,citation:p[0].id});
}
s.commercial={lines,subtotal_minor:subtotal,currency:s.request.currency,assumption:"Excludes applicable taxes and travel"};
return done();
