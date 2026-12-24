if(s.status!=="VALIDATED")return done();
const t=s.trusted,r=s.request;const lines=[];
for(const i of r.items){
 const rows=s.catalog.filter(c=>c.tenant===t.tenant&&c.version===t.catalog_version&&c.sku===i.sku);
 if(rows.length!==1){stop("catalog_missing_or_ambiguous");return done();}
 const c=rows[0];
 if(c.active!==true||!date(c.valid_until)||age(c.valid_until,t.as_of)<=0||!Number.isSafeInteger(c.unit_minor)||c.unit_minor<1||c.unit_minor>100000000||typeof c.label!=="string"||!/^[A-Za-z][A-Za-z0-9 .'-]{0,79}$/.test(c.label)){stop("catalog_invalid_or_expired");return done();}
 lines.push({sku:c.sku,label:c.label,qty:i.quantity,unit_minor:c.unit_minor,extended_minor:c.unit_minor*i.quantity,valid_until:c.valid_until});
}
const subtotal=lines.reduce((v,l)=>v+BigInt(l.extended_minor),0n);
const roundBps=(amount,bps)=>(amount*BigInt(bps)+5000n)/10000n;
const discount=roundBps(subtotal,r.discount_bps),net=subtotal-discount,tax=roundBps(net,t.tax_bps),total=net+tax;
s.pricing={lines,subtotal_minor:Number(subtotal),discount_minor:Number(discount),net_minor:Number(net),tax_minor:Number(tax),total_minor:Number(total)};
s.status="PRICED";return done();
