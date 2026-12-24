const ready=s.status==="PENDING";
const fmt=n=>Math.floor(n/100)+"."+String(n%100).padStart(2,"0");
let report=null;
if(ready){
 const t=s.trusted,b=s.snapshot,p=s.policy;
 const drafts=s.plan.groups.map(g=>({...g,review_key:[t.tenant,t.entity,b.snapshot_id,b.version,p.version,g.customer_id].join(":"),subject:"Account statement reminder",body:"Hello, our records show the following open invoices as of "+t.as_of.slice(0,10)+":\n"+g.invoices.map(i=>i.invoice_id+" (due "+i.due_date+"): USD "+fmt(i.open_minor)).join("\n")+"\nTotal open in this reminder: USD "+fmt(g.total_minor)+". If payment has already been made or you need to discuss an invoice, please contact your usual accounts receivable representative. Thank you.",review_status:"HUMAN_REVIEW_REQUIRED",sent:false}));
 report={tenant:t.tenant,entity:t.entity,as_of:t.as_of,snapshot_id:b.snapshot_id,snapshot_version:b.version,policy_id:p.id,policy_version:p.version,currency:b.currency,aging_minor:s.plan.aging_minor,open_total_minor:s.plan.open_total_minor,invoice_decisions:s.plan.invoice_decisions,drafts};
}
return [{json:{status:ready?(report.drafts.length?"REMINDER_REVIEW_DRAFTS":"NO_DRAFTS"):"HOLD",reason:ready?null:s.reason,report,sent:false,collection_action_taken:false,external_write_permitted:false}}];
