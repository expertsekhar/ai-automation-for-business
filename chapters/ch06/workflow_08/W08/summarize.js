const r=$input.all()[0].json;
if(r.status!=='PREVIEW')return [{json:r}];
const count=r.decisions.filter(d=>d.decision==='READY_FOR_REVIEW').length;
return [{json:{...r,summary:{unique_documents:r.decisions.length,ready:count,
 review:r.decisions.length-count,batches:r.batches.length},posting_permitted:false}}];
