s.status="PENDING";s.reason=null;
const t=s.trusted,p=s.policy,b=s.snapshot;
if(!goodContext(t,"TREASURY_REVIEWER"))return hold("session_invalid");
if(!scope(p,t)||!id(p.id)||!pos(p.version)||p.status!=="APPROVED"||p.horizon_weeks!==4||!int(p.buffer_minor)||!same(p.scenarios,[{id:"DOWNSIDE",receipt_bps:6000},{id:"BASE",receipt_bps:8500},{id:"UPSIDE",receipt_bps:10000}]))return hold("policy_invalid");
if(!scope(b,t)||!id(b.snapshot_id)||!pos(b.version)||!iso(b.as_of)||Date.parse(b.as_of)>Date.parse(t.as_of)||Date.parse(t.as_of)-Date.parse(b.as_of)>600000||b.currency!=="USD"||!obj(b.opening)||!int(b.opening.balance_minor)||b.opening.status!=="RECONCILED"||!pos(b.opening.version)||b.opening.cutoff!==t.as_of.slice(0,10)+"T00:00:00Z"||!Array.isArray(b.events)||b.events.length>100)return hold("snapshot_invalid_or_stale");
const start=Date.parse(b.opening.cutoff),end=start+28*86400000;
if(b.events.some(e=>!scope(e,t)||!id(e.event_id)||!id(e.source_ref)||!pos(e.version)||!["EXPECTED_RECEIPT","PLANNED_OUTFLOW"].includes(e.type)||!date(e.date)||Date.parse(e.date+"T00:00:00Z")<start||Date.parse(e.date+"T00:00:00Z")>=end||!pos(e.amount_minor)||e.currency!=="USD"||e.status!=="APPROVED_FORECAST_INPUT")||new Set(b.events.map(e=>e.event_id)).size!==b.events.length||new Set(b.events.map(e=>e.source_ref)).size!==b.events.length)return hold("event_invalid_or_duplicate");
if(b.events.reduce((n,e)=>n+e.amount_minor,0)+b.opening.balance_minor>1000000000)return hold("aggregate_out_of_bounds");
return emit();
