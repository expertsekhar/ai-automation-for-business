s.quote=null;s.external_write_permitted=false;s.issue_permitted=false;s.status="VALIDATED";s.reason=null;
const t=s.trusted??{},r=s.request??{},o=s.opportunity??{};
const string=x=>typeof x==="string"&&/^[A-Za-z][A-Za-z0-9 .'-]{0,79}$/.test(x);
if(!ident(t.tenant)||!date(t.as_of)||t.policy!=="QUOTE-1"||t.currency!=="USD"||!ident(t.catalog_version)||!integer(t.tax_bps)||t.tax_bps>2500||r.tenant!==t.tenant||o.tenant!==t.tenant||!ident(r.quote_id)||!ident(r.opportunity_id)||o.id!==r.opportunity_id||!integer(r.opportunity_version)||r.opportunity_version<1||o.version!==r.opportunity_version||!integer(r.revision)||r.revision<1||r.currency!==t.currency||!string(o.company)||!ident(o.owner_id)||!Array.isArray(r.items)||r.items.length<1||r.items.length>20||!Array.isArray(s.catalog)||!Array.isArray(s.state?.quotes)){stop("invalid_scope_or_request");return done();}
if(o.stage!=="PROPOSAL"||o.active!==true){stop("opportunity_not_eligible");return done();}
if(!integer(r.discount_bps)||r.discount_bps>1500){stop("discount_outside_policy");return done();}
const skus=r.items.map(i=>i.sku);
if(new Set(skus).size!==skus.length||r.items.some(i=>Object.keys(i).sort().join(",")!=="quantity,sku"||!ident(i.sku)||!integer(i.quantity)||i.quantity<1||i.quantity>100)){stop("invalid_items");return done();}
return done();
