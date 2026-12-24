if(s.status!=="CLASSIFIED")return done();
const t=s.trusted,r=s.request,a=s.classified;delete s.classified;
const sentiments=Object.fromEntries(["POSITIVE","NEGATIVE","NEUTRAL","MIXED","UNCLASSIFIED"].map(k=>[k,a.filter(x=>x.sentiment===k).length]));
const counts={};for(const x of a)counts[x.theme]=(counts[x.theme]||0)+1;
const themes=Object.keys(counts).sort().filter(k=>counts[k]>=t.min_sample).map(theme=>({theme,count:counts[theme]}));
const suppressed=a.length-themes.reduce((n,x)=>n+x.count,0);
s.proposed={key:[t.tenant,r.report_id,r.revision].join(":"),tenant:t.tenant,brand_id:r.brand_id,report_id:r.report_id,revision:r.revision,batch_id:r.batch_id,batch_version:r.batch_version,start:r.start,end_exclusive:r.end_exclusive,as_of:t.as_of,policy:t.policy,sample_count:a.length,sentiments,themes,suppressed_theme_records:suppressed,review_count:a.filter(x=>x.review).length,status:"REVIEW_REQUIRED",external_action:false};
s.status="AGGREGATED";return done();
