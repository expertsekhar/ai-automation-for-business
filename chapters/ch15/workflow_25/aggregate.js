if(s.status!=="VALIDATED")return done();
const t=s.trusted,r=s.request,metrics=["impressions","clicks","conversions","spend_minor","value_minor"];
const round=(a,b,scale)=>b===0?null:Number((BigInt(a)*BigInt(scale)*2n+BigInt(b))/(2n*BigInt(b)));
const group=rows=>{
 const a={};for(const k of metrics)a[k]=rows.reduce((sum,x)=>sum+x[k],0);
 // CTR/CVR in integer basis points; CPC/CPA rounded to cents; ROAS hundredths.
 return {...a,ctr_bps:round(a.clicks,a.impressions,10000),cvr_bps:round(a.conversions,a.clicks,10000),cpc_minor:round(a.spend_minor,a.clicks,1),cpa_minor:round(a.spend_minor,a.conversions,1),roas_hundredths:round(a.value_minor,a.spend_minor,100)};
};
const channels=s.expected_channels.slice().sort().map(channel=>({channel,...group(s.rows.filter(x=>x.channel===channel))}));
const alerts=channels.flatMap(x=>[...(x.ctr_bps!==null&&x.ctr_bps<300?[{channel:x.channel,reason:"CTR_BELOW_3_PERCENT"}]:[]),...(x.cpa_minor!==null&&x.cpa_minor>4500?[{channel:x.channel,reason:"CPA_ABOVE_45_USD"}]:[]),...(x.ctr_bps===null||x.cpa_minor===null?[{channel:x.channel,reason:"MISSING_DENOMINATOR"}]:[])]);
s.proposed={key:[t.tenant,r.report_id,r.revision].join(":"),tenant:t.tenant,report_id:r.report_id,revision:r.revision,campaign_id:r.campaign_id,snapshot_id:r.snapshot_id,snapshot_version:r.snapshot_version,start:r.start,end_exclusive:r.end_exclusive,as_of:t.as_of,currency:t.currency,attribution:t.attribution,conversion:t.conversion,policy:t.policy,input_rows:s.rows.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.channel.localeCompare(b.channel)).map(x=>({date:x.date,channel:x.channel,...Object.fromEntries(metrics.map(k=>[k,x[k]]))})),totals:group(s.rows),channels,alerts,status:"REVIEW_REQUIRED",budget_changed:false};
s.status="AGGREGATED";return done();
