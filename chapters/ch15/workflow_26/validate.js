s.status="VALIDATED";s.reason=null;s.report=null;s.external_write_permitted=false;s.targeting_permitted=false;
const t=s.trusted??{},r=s.request??{};
if(!id(t.tenant)||!date(t.as_of)||t.policy!=="SENTIMENT-1"||t.purpose!=="AGGREGATE_INSIGHT"||t.language!=="en"||t.min_sample!==3||r.tenant!==t.tenant||!id(r.report_id)||!version(r.revision)||!id(r.brand_id)||!id(r.batch_id)||!version(r.batch_version)||!date(r.start)||!date(r.end_exclusive)||day(r.end_exclusive,r.start)<1||day(r.end_exclusive,r.start)>31||day(t.as_of,r.end_exclusive)<0||day(t.as_of,r.end_exclusive)>7||!Array.isArray(s.records)||s.records.length>500||!Array.isArray(s.state?.reports)){hold("invalid_scope_or_window");return done();}
const seen=new Set();
for(const x of s.records){
 if(x.tenant!==t.tenant||x.brand_id!==r.brand_id||x.batch_id!==r.batch_id||x.batch_version!==r.batch_version||!id(x.id)||!date(x.date)||day(x.date,r.start)<0||day(r.end_exclusive,x.date)<=0||!["OWNED_SURVEY","APPROVED_REVIEW_EXPORT"].includes(x.source)||x.authorized!==true||x.language!=="en"){hold("record_scope_or_permission");return done();}
 if(seen.has(x.id)){hold("duplicate_feedback");return done();}seen.add(x.id);
 // This accepts only a narrow, pre-redacted synthetic teaching vocabulary.
 if(typeof x.text!=="string"||x.text.length>180||!/[a-z]/i.test(x.text)||!/^[a-z ,.!?'-]+$/i.test(x.text)){hold("unsupported_text");return done();}
}
if(s.records.length<t.min_sample){hold("sample_below_threshold");return done();}
return done();
