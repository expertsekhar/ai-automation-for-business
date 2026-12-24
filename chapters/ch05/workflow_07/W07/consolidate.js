// Validate a complete set of synthetic snapshots; pre-aggregate each fact set.
const input=$input.all();
const hold=reason=>[{json:{status:'HOLD',reason,delivery_permitted:false}}];
if(input.length!==1)return hold('expected_one_snapshot');
const x=input[0].json;
if(!x||!x.complete||['accounts','invoices','tickets'].some(k=>x.complete[k]!==true))
  return hold('incomplete_snapshot');
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&
  Number.isFinite(Date.parse(v+'T00:00:00.000Z'))&&
  new Date(v+'T00:00:00.000Z').toISOString().slice(0,10)===v;
if(typeof x.period!=='string'||!/^\d{4}-\d{2}$/.test(x.period)||
   !date(x.period+'-01')||!date(x.as_of)||x.as_of.slice(0,7)!==x.period||
   new Date(Date.parse(x.as_of+'T00:00:00.000Z')+86400000).getUTCDate()!==1)
  return hold('invalid_period_or_cutoff');
if(['accounts','invoices','tickets'].some(k=>!Array.isArray(x[k])||x[k].length>10000))
  return hold('invalid_collection');
const id=(v,prefix)=>typeof v==='string'&&new RegExp('^'+prefix+'-\\d{3,8}$').test(v);
const accounts=new Map(),rows=new Map(),invoiceKeys=new Map(),ticketKeys=new Map();
for(const a of x.accounts){
  if(!a||!id(a.account_id,'A')||!['SMB','ENTERPRISE'].includes(a.segment))
    return hold('invalid_account');
  if(accounts.has(a.account_id))return hold('duplicate_account');
  accounts.set(a.account_id,a.segment);
  rows.set(a.account_id,{account_id:a.account_id,segment:a.segment,issued_count:0,issued_minor:0,open_tickets:0});
}
let invoice_duplicates=0,ticket_duplicates=0,outside_period=0,void_in_period=0;
for(const r of x.invoices){
  if(!r||!id(r.invoice_id,'I')||!id(r.account_id,'A')||!date(r.issued_date)||
     !Number.isSafeInteger(r.amount_minor)||r.amount_minor<=0||r.amount_minor>1000000000||
     r.currency!=='INR'||!['ISSUED','VOID'].includes(r.status))
    return hold('invalid_invoice');
  if(!accounts.has(r.account_id))return hold('orphan_invoice');
  const sig=JSON.stringify([r.account_id,r.issued_date,r.amount_minor,r.currency,r.status]);
  if(invoiceKeys.has(r.invoice_id)){
    if(invoiceKeys.get(r.invoice_id)!==sig)return hold('invoice_identity_conflict');
    invoice_duplicates++;continue;
  }
  invoiceKeys.set(r.invoice_id,sig);
  if(r.issued_date.slice(0,7)!==x.period){outside_period++;continue;}
  if(r.status==='VOID'){void_in_period++;continue;}
  const out=rows.get(r.account_id);
  out.issued_count++;out.issued_minor+=r.amount_minor;
}
for(const t of x.tickets){
  if(!t||!id(t.ticket_id,'T')||!id(t.account_id,'A')||!['OPEN','CLOSED'].includes(t.status))
    return hold('invalid_ticket');
  if(!accounts.has(t.account_id))return hold('orphan_ticket');
  const sig=JSON.stringify([t.account_id,t.status]);
  if(ticketKeys.has(t.ticket_id)){
    if(ticketKeys.get(t.ticket_id)!==sig)return hold('ticket_identity_conflict');
    ticket_duplicates++;continue;
  }
  ticketKeys.set(t.ticket_id,sig);
  if(t.status==='OPEN')rows.get(t.account_id).open_tickets++;
}
const out=[...rows.values()];
const totals=out.reduce((a,r)=>({issued_count:a.issued_count+r.issued_count,
  issued_minor:a.issued_minor+r.issued_minor,open_tickets:a.open_tickets+r.open_tickets}),
  {issued_count:0,issued_minor:0,open_tickets:0});
return [{json:{status:'READY_FOR_REVIEW',period:x.period,as_of:x.as_of,currency:'INR',
  input_counts:{accounts:x.accounts.length,invoices:x.invoices.length,tickets:x.tickets.length},
  diagnostics:{invoice_duplicates,ticket_duplicates,outside_period,void_in_period},
  totals,rows:out,delivery_permitted:false}}];
