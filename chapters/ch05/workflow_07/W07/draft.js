const r=$input.all()[0].json;
if(r.status!=='READY_FOR_REVIEW')return [{json:r}];
return [{json:{...r,draft_text:[
 'Monthly customer operations snapshot (draft)',
 'Period: '+r.period+'; ticket backlog as of '+r.as_of,
 'Accounts: '+r.rows.length+'; issued invoices: '+r.totals.issued_count,
 'Issued invoice value: INR '+(r.totals.issued_minor/100).toFixed(2),
 'Open tickets: '+r.totals.open_tickets,
 'No delivery performed.'
].join('\n')}}];
