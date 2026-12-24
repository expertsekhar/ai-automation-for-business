const x=$input.all()[0].json;
if(x.status!=='SELECTED')return [{json:x}];
const sections={STATUS:[],RISK:[],DECISION:[],ACTION:[]};
for(const e of x.selected)sections[e.kind].push({source_id:e.id,as_of:e.date,quote:e.text});
const verdict=x.eligible_count===0?'INSUFFICIENT_EVIDENCE':x.missing_mandatory.length?'REVIEW_INCOMPLETE':'READY_FOR_REVIEW';
return [{json:{status:'BRIEF_PREVIEW',verdict,run_id:x.request.run_id,as_of:x.request.as_of,meeting:x.meeting,
 sections,missing_mandatory:x.missing_mandatory,
 agenda_proposals:[...sections.DECISION,...sections.ACTION].map(e=>({source_id:e.source_id,discussion:e.quote})),
 summary:{eligible_notes:x.eligible_count,selected_notes:x.selected.length,risks:sections.RISK.length,decisions:sections.DECISION.length,action_candidates:sections.ACTION.length},
 share_permitted:false}}];
