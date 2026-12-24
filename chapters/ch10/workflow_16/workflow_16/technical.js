if(!charge("technical",3))return done();
let lines=[],days=0;
for(const l of s.request.lines){
 const c=catalogFor(l.sku);
 if(c.length!==1||!pos(c[0].days)||typeof c[0].description!=="string"||!c[0].description.trim()){fail("catalog_missing_or_ambiguous:"+l.sku);return done();}
 const total=c[0].days*l.qty;
 if(!pos(total)||!nonneg(days+total)){fail("delivery_overflow");return done();}
 days+=total;lines.push({sku:l.sku,qty:l.qty,description:c[0].description,days:total,citation:c[0].id});
}
s.technical={lines,days,assumption:"Serial delivery; subject to human scheduling review"};
return done();
