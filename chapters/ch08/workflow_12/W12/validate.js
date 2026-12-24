const x=$input.all()[0].json;
if(x.status!=='SCOPED')return [{json:x}];
const hold=reason=>[{json:{status:'HOLD',reason,share_permitted:false}}];
const v=x.mock_candidate,r=x.request;
if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).sort().join(',')!=='meeting_id,reference_ids,run_id')return hold('invalid_candidate');
if(v.run_id!==r.run_id||v.meeting_id!==r.meeting_id)return hold('candidate_scope_mismatch');
if(!Array.isArray(v.reference_ids)||v.reference_ids.length>r.max_refs||new Set(v.reference_ids).size!==v.reference_ids.length||
 v.reference_ids.some(id=>typeof id!=='string'||!x.evidence.some(e=>e.id===id)))return hold('invalid_reference');
if(x.evidence.length>0&&v.reference_ids.length===0)return hold('empty_selection');
const selected=x.evidence.filter(e=>v.reference_ids.includes(e.id));
// Explicit narrow safety rule: every available risk and decision must be surfaced.
const missing=x.evidence.filter(e=>['RISK','DECISION'].includes(e.kind)&&!v.reference_ids.includes(e.id)).map(e=>e.id);
return [{json:{status:'SELECTED',request:r,meeting:x.meeting,eligible_count:x.evidence.length,selected,missing_mandatory:missing,share_permitted:false}}];
