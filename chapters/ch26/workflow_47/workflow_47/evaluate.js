if(s.status!=="PENDING")return emit();
const {trusted:t,snapshot:b,policy:p}=s;
const rows=b.requests.map(r=>{
 const stages=r.personal_data==="UNKNOWN"?null:[["DEPT_OWNER"],["SECURITY",...(r.personal_data==="YES"?["PRIVACY"]:[])],["PROCUREMENT",...(r.annual_spend_minor>0?["FINANCE"]:[])]];
 const required=stages?stages.flat():[];
 let disposition=null,reason=null,stage=null,pending_roles=[],completed_stages=0;
 const bad=msg=>{disposition="DATA_REVIEW";reason=msg;stage=null;pending_roles=[];completed_stages=0;};
 const aMap=new Map(r.assignments.map(a=>[a.role,a]));
 const dMap=new Map(r.decisions.map(d=>[d.role,d]));
 if(r.policy_id!==p.id||r.policy_version!==p.version)bad("REQUEST_POLICY_MISMATCH");
 else if(stages===null)bad("PERSONAL_DATA_UNKNOWN");
 else if(r.assignments.length!==required.length||aMap.size!==required.length||required.some(x=>!aMap.has(x)))bad("ASSIGNMENT_SET_MISMATCH");
 else if(r.assignments.some(a=>a.actor===r.requester)||new Set(r.assignments.map(a=>a.actor)).size!==r.assignments.length)bad("SEPARATION_OF_DUTIES");
 else if(dMap.size!==r.decisions.length)bad("MULTIPLE_DECISIONS_FOR_ROLE");
 else if(r.decisions.some(d=>d.request_id!==r.request_id||d.request_version!==r.version||d.policy_id!==p.id||d.policy_version!==p.version))bad("DECISION_VERSION_OR_REQUEST_MISMATCH");
 else if(r.decisions.some(d=>!aMap.has(d.role)||d.actor!==aMap.get(d.role).actor))bad("UNASSIGNED_DECISION_ACTOR");
 else if(r.decisions.some(d=>d.decided_at<r.submitted_at||d.decided_at>r.due_at))bad("DECISION_OUTSIDE_WINDOW");
 else{
  let gate=r.submitted_at;
  for(let i=0;i<stages.length;i++){
   const roles=stages[i],votes=roles.map(x=>dMap.get(x)).filter(Boolean);
   // Strictly later than the preceding stage's final approval; first stage may equal submission.
   if(votes.some(d=>i===0?d.decided_at<gate:d.decided_at<=gate)){bad("STAGE_CHRONOLOGY");break;}
   const later=stages.slice(i+1).flat().some(x=>dMap.has(x));
   if(votes.some(d=>d.outcome==="REJECT")){
    if(later)bad("VOTE_AFTER_BLOCKED_STAGE");
    else{disposition="REJECTED";reason="REQUIRED_REVIEWER_REJECTED";stage=i+1;}
    break;
   }
   if(votes.length<roles.length){
    if(later)bad("VOTE_BEFORE_STAGE_COMPLETE");
    else{
     stage=i+1;pending_roles=roles.filter(x=>!dMap.has(x));
     disposition=t.as_of>r.due_at?"EXPIRED":"PENDING";
     reason=disposition==="EXPIRED"?"RESPONSE_DEADLINE_PASSED":"AWAITING_REQUIRED_REVIEWERS";
    }
    break;
   }
   completed_stages++;
   gate=votes.map(d=>d.decided_at).sort().at(-1);
  }
  if(disposition===null){disposition="READY_FOR_FINAL_REVIEW";reason="ALL_REQUIRED_APPROVALS_RECORDED";}
 }
 return {request_id:r.request_id,source_ref:r.source_ref,request_version:r.version,requester:r.requester,policy_id:r.policy_id,policy_version:r.policy_version,personal_data:r.personal_data,currency:r.currency,annual_spend_minor:r.annual_spend_minor,submitted_at:r.submitted_at,due_at:r.due_at,required_stages:stages,completed_stages,stage,pending_roles,disposition,reason,assignment_evidence:r.assignments.map(a=>({role:a.role,actor:a.actor,source_ref:a.assignment_ref,version:a.version})),decision_evidence:r.decisions.map(d=>({decision_id:d.decision_id,source_ref:d.source_ref,version:d.version,request_id:d.request_id,request_version:d.request_version,policy_id:d.policy_id,policy_version:d.policy_version,role:d.role,actor:d.actor,outcome:d.outcome,decided_at:d.decided_at})),review_key:[t.tenant,t.entity,r.request_id,r.version,p.id,p.version].join(":")};
});
const counts=Object.fromEntries(["READY_FOR_FINAL_REVIEW","PENDING","EXPIRED","REJECTED","DATA_REVIEW"].map(d=>[d,rows.filter(r=>r.disposition===d).length]));
s.plan={rows,counts};
return emit();
