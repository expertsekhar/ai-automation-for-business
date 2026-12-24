if(s.status!=="PRICED")return done();
const t=s.trusted,r=s.request,o=s.opportunity,p=s.pricing;
const money=x=>(x/100).toFixed(2);
const validity=new Date(Date.parse(t.as_of)+7*86400000).toISOString().slice(0,10);
const expires=[validity,...p.lines.map(l=>l.valid_until)].sort()[0];
s.proposed={key:[t.tenant,r.quote_id,r.revision].join(":"),tenant:t.tenant,quote_id:r.quote_id,revision:r.revision,opportunity_id:o.id,opportunity_version:o.version,owner_id:o.owner_id,company:o.company,currency:t.currency,catalog_version:t.catalog_version,policy:t.policy,discount_bps:r.discount_bps,tax_bps:t.tax_bps,as_of:t.as_of,valid_until_exclusive:expires,pricing:p,approval:r.discount_bps>500?"MANAGER_REVIEW_REQUIRED":"OWNER_REVIEW_REQUIRED",narrative:"Draft for "+o.company+". Proposed scope: "+p.lines.map(l=>l.qty+" x "+l.label).join("; ")+". Illustrative total USD "+money(p.total_minor)+". Subject to review; not an offer.",issued:false};
s.status="DRAFTED";return done();
