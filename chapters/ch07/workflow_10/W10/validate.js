// Validate the adapter output; no model or provider call.
const x=$input.all()[0].json;
if(x.status!=='PREPARED')return [{json:x}];
const outcomes=[];
const keys=['action_line_ids','message_id','response_intent','summary_line_ids'];
for(const item of x.cases){
 const {email:e,mock_response:r,flagged}=item, id=e.message_id;
 const base={message_id:id,send_permitted:false};
 function review(reason){outcomes.push({...base,status:'REVIEW_REQUIRED',reason,summary:[],actions:[],intent:null});}
 if(flagged){review('suspicious_input_marker');continue;}
 if(r.status!=='OK'){review('provider_'+r.status.toLowerCase());continue;}
 let v;
 try{v=JSON.parse(r.raw);}catch{review('invalid_json');continue;}
 if(!v||typeof v!=='object'||Array.isArray(v)||JSON.stringify(Object.keys(v).sort())!==JSON.stringify(keys)){
  review('invalid_schema');continue;
 }
 if(v.message_id!==id){review('message_id_mismatch');continue;}
 if(!['ACKNOWLEDGE','CLARIFY','NO_REPLY'].includes(v.response_intent)){review('invalid_intent');continue;}
 const ids=new Map(e.lines.map(l=>[l.id,l.text]));
 function refs(a,min){return Array.isArray(a)&&a.length>=min&&a.length<=4&&new Set(a).size===a.length&&a.every(i=>typeof i==='string'&&ids.has(i));}
 if(!refs(v.summary_line_ids,1)||!refs(v.action_line_ids,0)||
    !v.action_line_ids.every(id=>v.summary_line_ids.includes(id))){
  review('invalid_evidence_reference');continue;
 }
 if(v.response_intent==='NO_REPLY'&&v.action_line_ids.length>0){
  review('action_intent_conflict');continue;
 }
 // Source quotes only; the model cannot invent wording or destinations.
 const select=list=>list.map(id=>({line_id:id,text:ids.get(id)}));
 outcomes.push({...base,status:'READY_FOR_REVIEW',reason:'candidate_validated',
  summary:select(v.summary_line_ids),actions:select(v.action_line_ids),intent:v.response_intent});
}
return [{json:{status:'VALIDATED',prompt_version:x.prompt_version,outcomes,send_permitted:false}}];
