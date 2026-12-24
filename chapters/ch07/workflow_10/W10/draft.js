const r=$input.all()[0].json;
if(r.status!=='VALIDATED')return [{json:r}];
const templates={
 ACKNOWLEDGE:'Thank you for your message. I have received it for review.',
 CLARIFY:'Thank you for your message. Could you please clarify the missing details?'
};
const results=r.outcomes.map(o=>({...o,draft_text:o.status==='READY_FOR_REVIEW'&&
    o.intent!=='NO_REPLY'?templates[o.intent]:null,send_permitted:false}));
const ready=results.filter(o=>o.status==='READY_FOR_REVIEW').length;
return [{json:{status:'PREVIEW',prompt_version:r.prompt_version,results,
 summary:{messages:results.length,ready,review_required:results.length-ready,
 draft_count:results.filter(o=>o.draft_text!==null).length,
 action_candidates:results.reduce((n,o)=>n+o.actions.length,0)},
 send_permitted:false}}];
