if(s.status!=="PENDING")return emit();
const p=s.policy,b=s.snapshot,start=Date.parse(b.opening.cutoff),day=86400000;
const ymd=x=>new Date(x).toISOString().slice(0,10);
const weeks=Array.from({length:4},(_,i)=>({start:ymd(start+i*7*day),end:ymd(start+(i*7+6)*day),expected_receipts_minor:0,planned_outflows_minor:0,source_refs:[]}));
for(const e of b.events){
 const i=Math.floor((Date.parse(e.date+"T00:00:00Z")-start)/(7*day)),w=weeks[i];
 w[e.type==="EXPECTED_RECEIPT"?"expected_receipts_minor":"planned_outflows_minor"]+=e.amount_minor;w.source_refs.push(e.source_ref);
}
for(const w of weeks)w.source_refs.sort();
const scenarios=p.scenarios.map(sc=>{
 let opening=b.opening.balance_minor;
 const rows=weeks.map(w=>{
  const receipts=Math.floor(w.expected_receipts_minor*sc.receipt_bps/10000);
  const closing=opening+receipts-w.planned_outflows_minor;
  const row={week_start:w.start,week_end:w.end,opening_minor:opening,scenario_receipts_minor:receipts,planned_outflows_minor:w.planned_outflows_minor,closing_minor:closing};
  opening=closing;return row;
 });
 return {scenario:sc.id,receipt_bps:sc.receipt_bps,weeks:rows,min_closing_minor:Math.min(...rows.map(x=>x.closing_minor)),first_below_buffer:rows.find(w=>w.closing_minor<p.buffer_minor)?.week_end??null,first_negative:rows.find(w=>w.closing_minor<0)?.week_end??null};
});
s.plan={raw_weeks:weeks,scenarios,observations:scenarios.map(({scenario,first_below_buffer,first_negative})=>({scenario,first_below_buffer,first_negative}))};
return emit();
