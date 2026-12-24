if(s.status!=="PENDING")return emit();
const t=s.trusted,p=s.policy,b=s.snapshot,today=t.as_of.slice(0,10);
const days=(d)=>Math.round((Date.parse(today+"T00:00:00Z")-Date.parse(d+"T00:00:00Z"))/86400000);
const customerMap=new Map(b.customers.map(c=>[c.customer_id,c]));
const aged={CURRENT:0,D1_30:0,D31_60:0,D61_90:0,D91_PLUS:0};
const rows=b.invoices.map(i=>{const open=i.original_minor-i.paid_minor-i.credit_minor,d=days(i.due_date);return {...i,open_minor:open,days_overdue:Math.max(0,d),bucket:d<=0?"CURRENT":d<=30?"D1_30":d<=60?"D31_60":d<=90?"D61_90":"D91_PLUS"}});
const allOpen=rows.filter(i=>i.open_minor>0),paused=new Map();
for(const i of allOpen){
 if(i.disputed)paused.set(i.customer_id,"CUSTOMER_DISPUTE_REVIEW");
 else if(i.promise_until!==null&&i.promise_until>=today&&!paused.has(i.customer_id))paused.set(i.customer_id,"CUSTOMER_PROMISE_ACTIVE");
}
const eligible=new Map(),decisions=[];
for(const i of rows){
 const c=customerMap.get(i.customer_id);
 aged[i.bucket]+=i.open_minor;
 let reason=null;
 if(i.open_minor===0)reason="SETTLED";
 else if(paused.has(i.customer_id))reason=paused.get(i.customer_id);
 else if(c.status!=="ACTIVE"||!c.reminders_allowed)reason="CUSTOMER_CONTACT_PAUSED";
 else if(i.days_overdue<p.grace_days)reason="NOT_DUE_OR_GRACE";
 else if(i.days_overdue>=p.internal_escalation_days)reason="INTERNAL_REVIEW_ONLY";
 else if(c.last_contact_date!==null&&days(c.last_contact_date)<p.cooldown_days)reason="CONTACT_COOLDOWN";
 else {if(!eligible.has(i.customer_id))eligible.set(i.customer_id,[]);eligible.get(i.customer_id).push(i);}
 decisions.push({invoice_id:i.invoice_id,invoice_version:i.version,customer_id:i.customer_id,open_minor:i.open_minor,days_overdue:i.days_overdue,bucket:i.bucket,decision:reason||"DRAFT_ELIGIBLE"});
}
const sum=Object.values(aged).reduce((n,v)=>n+v,0);
if(!int(sum))return hold("aggregate_out_of_bounds");
s.plan={aging_minor:aged,open_total_minor:sum,invoice_decisions:decisions,groups:[...eligible.entries()].map(([cid,rs])=>({customer_id:cid,contact_id:customerMap.get(cid).contact_id,customer_version:customerMap.get(cid).version,oldest_days:Math.max(...rs.map(i=>i.days_overdue)),total_minor:rs.reduce((n,i)=>n+i.open_minor,0),invoices:rs.map(i=>({invoice_id:i.invoice_id,version:i.version,open_minor:i.open_minor,due_date:i.due_date,days_overdue:i.days_overdue})).sort((a,b)=>b.days_overdue-a.days_overdue||a.invoice_id.localeCompare(b.invoice_id))})).sort((a,b)=>b.oldest_days-a.oldest_days||b.total_minor-a.total_minor||a.customer_id.localeCompare(b.customer_id))};
return emit();
