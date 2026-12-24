if(s.status!=="PENDING")return emit();
const {policy:p,snapshot:b}=s;
const normal=x=>" "+x.toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
const has=(str,terms)=>terms.some(w=>str.includes(" "+w+" "));
const rows=b.tickets.map(q=>{
 const str=normal(q.text),basic={ticket_id:q.ticket_id,ticket_version:q.version,source_ref:q.source_ref,channel:q.channel,impact:q.impact,impact_evidence_ref:q.impact_evidence_ref};
 const route=(queue,priority,state,reason,category=null)=>{
  if(!b.available_queues.includes(queue))return {...basic,proposed_queue:"TRIAGE-DESK",priority,state:"TRIAGE_DRAFT",reason:"TARGET_QUEUE_UNAVAILABLE",original_queue:queue,original_reason:reason,category};
  return {...basic,proposed_queue:queue,priority,state,reason,original_queue:null,original_reason:null,category};
 };
 const tri=(reason)=>route("TRIAGE-DESK","P3","TRIAGE_DRAFT",reason);
 // Security signals and modeled verified impact take precedence; security desk retains impact evidence.
 if(has(str,p.security_terms))return route("SECURITY-DESK","P1","ESCALATION_DRAFT","POTENTIAL_SECURITY_INCIDENT");
 if(q.impact==="WIDESPREAD")return route("INCIDENT-DESK","P1","ESCALATION_DRAFT","VERIFIED_WIDESPREAD_IMPACT");
 if(q.impact==="LIMITED")return route("INCIDENT-DESK","P2","ESCALATION_DRAFT","VERIFIED_LIMITED_IMPACT");
 if(q.human_requested||has(str,p.human_terms))return tri("HUMAN_REQUESTED");
 if(q.language!==p.language)return tri("UNSUPPORTED_LANGUAGE");
 if(has(str,p.injection_terms))return tri("SUSPECTED_INSTRUCTION_OVERRIDE");
 const matches=Object.entries(p.categories).filter(([_,terms])=>has(str,terms)).map(([name])=>name);
 if(matches.length>1)return tri("MULTIPLE_INTENTS");
 const m=q.mock;
 if(!keys(m,["category","confidence_bps"])||!["DELIVERY","BILLING","ACCESS","UNKNOWN"].includes(m.category)||!int(m.confidence_bps)||m.confidence_bps>10000)return tri("MOCK_SCHEMA_INVALID");
 if(m.confidence_bps<p.min_confidence_bps)return tri("LOW_MOCK_CONFIDENCE");
 if(matches.length===0)return tri("NO_DETERMINISTIC_MATCH");
 if(m.category!==matches[0])return tri("CLASSIFIER_DISAGREEMENT");
 return route(p.queues[m.category],"P3","ROUTING_DRAFT","CLASSIFIER_AND_RULE_AGREE",m.category);
});
s.plan={rows,routing_drafts:rows.filter(r=>r.state==="ROUTING_DRAFT").length,escalation_drafts:rows.filter(r=>r.state==="ESCALATION_DRAFT").length,triage_drafts:rows.filter(r=>r.state==="TRIAGE_DRAFT").length,priorities:{P1:rows.filter(r=>r.priority==="P1").length,P2:rows.filter(r=>r.priority==="P2").length,P3:rows.filter(r=>r.priority==="P3").length}};
return emit();
