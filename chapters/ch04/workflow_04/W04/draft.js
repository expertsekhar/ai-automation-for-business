// Deterministic summary, not AI inference. Never sends a message.
const r=$input.all()[0].json;
if(r.status!=='READY_FOR_REVIEW')return [{json:r}];
const money=n=>'INR '+(n/100).toFixed(2);
return [{json:{...r,draft_text:[
    'Daily order snapshot (draft for review)',
    'UTC window: '+r.start_utc+' to '+r.end_utc+' (end excluded)',
    'Confirmed: '+r.counts.CONFIRMED+'; value '+money(r.confirmed_minor),
    'Pending: '+r.counts.PENDING+'; cancelled: '+r.counts.CANCELLED,
    'Duplicates: '+r.duplicates+'; unique outside window: '+r.outside_window,
    'No delivery performed.'
].join('\n')}}];
