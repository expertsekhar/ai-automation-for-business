if(s.status!=="PENDING")return emit();
const {trusted:t,snapshot:b,policy:p}=s;
const rows=b.tickets.map(r=>{
 let disposition,reason,priority=null,target=null,ack_elapsed_minutes=null,ack_state=null,recommendation_state="NOT_EVALUATED",recommendation=null;
 // Security flags require a distinct review even if a source marks a record resolved or a request.
 if(r.security_signal!=="NO"){
  disposition="SECURITY_REVIEW";reason=r.security_signal==="YES"?"SECURITY_SIGNAL_PRESENT":"SECURITY_STATUS_UNKNOWN";priority="P1";
 }else if(r.state==="RESOLVED"){disposition="RESOLVED_NO_ACTIVE_TRIAGE";reason="RESOLUTION_EVIDENCE_PRESENT";}
 else if(r.kind==="REQUEST"){disposition="SERVICE_REQUEST_ROUTE";reason="REQUEST_NOT_INCIDENT";}
 else if(r.impact===null||r.urgency===null){disposition="DATA_REVIEW";reason="IMPACT_OR_URGENCY_MISSING";}
 else{
  disposition="INCIDENT_TRIAGE_DRAFT";reason="APPROVED_PRIORITY_MATRIX";priority=p.matrix[r.impact][r.urgency];
  const match=p.catalog.find(k=>k.service===r.service&&k.signal===r.signal);
  if(!match)recommendation_state="NO_APPROVED_MATCH";
  else{
   const expected={runbook_id:match.runbook_id,version:match.version,step:match.step,evidence_ref:r.evidence_ref};
   if(r.mock===null||r.mock===undefined)recommendation_state="MOCK_UNAVAILABLE";
   else if(!same(r.mock,expected))recommendation_state="MOCK_DISAGREEMENT_OR_SCHEMA";
   else{recommendation_state="VERIFIED_SAMPLE_PROPOSAL";recommendation=expected;}
  }
 }
 // For a resolved record with a security signal retain review but do not calculate an active incident clock.
 if(priority!==null&&r.state!=="RESOLVED"){
  target=p.ack_target_minutes[priority];
  ack_elapsed_minutes=(Date.parse(r.ack_at||t.as_of)-Date.parse(r.opened_at))/60000;
  ack_state=r.ack_at===null?(ack_elapsed_minutes>target?"BREACHED_UNACKNOWLEDGED":"PENDING_WITHIN_TARGET"):(ack_elapsed_minutes>target?"ACKNOWLEDGED_LATE":"ACKNOWLEDGED_WITHIN_TARGET");
 }
 return {ticket_id:r.ticket_id,source_ref:r.source_ref,source_version:r.version,evidence_ref:r.evidence_ref,evidence_version:r.evidence_version,kind:r.kind,service:r.service,signal:r.signal,source_state:r.state,impact:r.impact,urgency:r.urgency,security_signal:r.security_signal,opened_at:r.opened_at,ack_at:r.ack_at,resolved_at:r.resolved_at,disposition,reason,priority,ack_target_minutes:target,ack_elapsed_minutes,ack_state,recommendation_state,recommendation};
});
const counts=Object.fromEntries(["INCIDENT_TRIAGE_DRAFT","SECURITY_REVIEW","DATA_REVIEW","RESOLVED_NO_ACTIVE_TRIAGE","SERVICE_REQUEST_ROUTE"].map(d=>[d,rows.filter(r=>r.disposition===d).length]));
const priorities=Object.fromEntries(["P1","P2","P3","P4"].map(d=>[d,rows.filter(r=>r.priority===d).length]));
const ack_counts=Object.fromEntries(["BREACHED_UNACKNOWLEDGED","PENDING_WITHIN_TARGET","ACKNOWLEDGED_LATE","ACKNOWLEDGED_WITHIN_TARGET"].map(d=>[d,rows.filter(r=>r.ack_state===d).length]));
s.plan={rows,counts,priorities,ack_counts,accepted_recommendations:rows.filter(r=>r.recommendation!==null).length};
return emit();
