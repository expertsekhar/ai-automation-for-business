if(s.status!=="RUNNING")return done();
const e=s.normalized,t=s.trusted;
const candidates=s.directory.filter(d=>d.tenant===e.tenant&&d.domain===e.company_domain&&d.status==="APPROVED");
if(candidates.length>1){stop("ambiguous_company");return done();}
const d=candidates[0];
if(!d||!ident(d.id)||!date(d.verified)||age(t.as_of,d.verified)<0||age(t.as_of,d.verified)>90||
 typeof d.company!=="string"||!d.company.trim()||d.company.length>120||!["SOFTWARE","MANUFACTURING","OTHER"].includes(d.industry)||
 !["SMALL","MID","LARGE"].includes(d.size)||!["EAST","WEST","OTHER"].includes(d.region)){
 s.enrichment={status:"REVIEW_REQUIRED"};return done();}
s.enrichment={status:"VERIFIED",source_id:d.id,verified:d.verified,company:d.company,industry:d.industry,size:d.size,region:d.region};
return done();
