if(s.status!=="PENDING")return emit();
const {policy:p,snapshot:b}=s,inv=new Map(b.invitations.map(i=>[i.invitation_id,i]));
const normal=x=>" "+x.toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
const rows=b.responses.map(r=>{
 const i=inv.get(r.invitation_id);
 const escalation_reasons=[];
 if(r.rating<=p.escalation_max)escalation_reasons.push("LOW_RATING");
 if(r.followup_requested)escalation_reasons.push("FOLLOWUP_REQUESTED");
 let observation=null,comment_state;
 if(r.comment===null)comment_state="NO_COMMENT";
 else if(r.language!=="EN")comment_state="UNSUPPORTED_LANGUAGE";
 else{
  const str=normal(r.comment),matched=p.cues.filter(c=>str.includes(" "+c.phrase+" "));
  if(matched.length===0)comment_state="NO_CUE";
  else if(matched.length>1)comment_state="MULTIPLE_CUES";
  else {
   const o={theme:matched[0].theme,sentiment:matched[0].sentiment};
   if(!same(r.mock,o))comment_state="MOCK_DISAGREEMENT_OR_SCHEMA";
   else{observation=o;comment_state="VERIFIED_SAMPLE_CUE"}
  }
 }
 return {response_id:r.response_id,response_version:r.version,source_ref:r.source_ref,invitation_id:i.invitation_id,invitation_version:i.version,invitation_source_ref:i.source_ref,customer_ref:r.customer_ref,rating:r.rating,comment_state,observation,escalation_reasons,internal_escalation_draft:escalation_reasons.length>0,followup_permission:i.followup_permission,followup_review_candidate:r.followup_requested&&i.followup_permission==="ALLOWED"};
});
const ratings={1:0,2:0,3:0,4:0,5:0};for(const r of rows)ratings[r.rating]++;
const responses=rows.length,delivered=b.invitations.length,satisfied=rows.filter(r=>r.rating>=p.satisfied_min).length;
const observations=rows.filter(r=>r.observation!==null),sentiment={POSITIVE:observations.filter(r=>r.observation.sentiment==="POSITIVE").length,NEGATIVE:observations.filter(r=>r.observation.sentiment==="NEGATIVE").length};
s.plan={rows,delivered,responses,nonresponses:delivered-responses,ratings,satisfied,csat_bps:responses===0?null:Math.round(satisfied*10000/responses),response_rate_bps:delivered===0?null:Math.round(responses*10000/delivered),accepted_observations:observations.length,unclassified_observations:responses-observations.length,sentiment,escalation_drafts:rows.filter(r=>r.internal_escalation_draft).length,followup_review_candidates:rows.filter(r=>r.followup_review_candidate).length};
return emit();
