s.status="VALIDATED";s.reason=null;s.report=null;s.external_write_permitted=false;s.budget_change_permitted=false;
const t=s.trusted??{},r=s.request??{},chs=s.expected_channels,rows=s.rows;
const bounded=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
if(!id(t.tenant)||!date(t.as_of)||t.policy!=="METRICS-1"||t.currency!=="USD"||t.attribution!=="LAST_CLICK_DEMO"||t.conversion!=="QUALIFIED_ACTION"||t.source!=="VERIFIED_EXPORT"||r.tenant!==t.tenant||!id(r.report_id)||!version(r.revision)||!id(r.snapshot_id)||!version(r.snapshot_version)||!id(r.campaign_id)||!date(r.start)||!date(r.end_exclusive)||day(r.end_exclusive,r.start)<1||day(r.end_exclusive,r.start)>31||day(t.as_of,r.end_exclusive)<0||day(t.as_of,r.end_exclusive)>7||!Array.isArray(chs)||chs.slice().sort().join(",")!=="SEARCH,SOCIAL"||!Array.isArray(rows)||!Array.isArray(s.state?.reports)){hold("invalid_scope_or_window");return done();}
const seen=new Set();
for(const x of rows){
 if(x.tenant!==t.tenant||x.campaign_id!==r.campaign_id||x.snapshot_id!==r.snapshot_id||x.snapshot_version!==r.snapshot_version||!date(x.date)||day(x.date,r.start)<0||day(r.end_exclusive,x.date)<=0||!chs.includes(x.channel)||x.currency!==t.currency||x.attribution!==t.attribution||x.conversion!==t.conversion||x.source!==t.source){hold("row_scope_or_dimension");return done();}
 if(!["impressions","clicks","conversions","spend_minor","value_minor"].every(k=>bounded(x[k]))||x.clicks>x.impressions||x.conversions>x.clicks||(!x.conversions&&x.value_minor)){hold("invalid_metric");return done();}
 const k=x.date+":"+x.channel;if(seen.has(k)){hold("duplicate_grain");return done();}seen.add(k);
}
if(seen.size!==day(r.end_exclusive,r.start)*chs.length){hold("incomplete_snapshot");return done();}
return done();
