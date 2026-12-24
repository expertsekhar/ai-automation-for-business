if(s.status!=="RUNNING")return done();
const l=s.lead,t=s.trusted;
const components={industry:l.industry==="SOFTWARE"?25:0,size:l.size==="MID"||l.size==="LARGE"?15:0,region:l.region==="EAST"||l.region==="WEST"?10:0,intent:l.intent==="DEMO_REQUEST"?35:l.intent==="WEBINAR"?15:0,recency:age(t.as_of,l.event_date)<=7?15:0};
const points=Object.values(components).reduce((a,b)=>a+b,0);
s.score={points,components,policy_version:t.policy_version,tier:points>=70?"PRIORITY":points>=45?"REVIEW":"LOW"};
if(s.score.tier!=="PRIORITY"){s.status="MANUAL_REVIEW";s.reason="below_assignment_threshold";}
return done();
