if(s.status!=="PENDING")return emit();
const {policy:p,snapshot:b,trusted:t}=s,today=t.as_of.slice(0,10);
const days=(a,z)=>Math.round((Date.parse(z+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/86400000);
const rows=b.profiles.map(c=>{
 const enough=c.prior_events>=p.min_prior_events;
 const decline=enough?Math.floor((c.prior_events-c.current_events)*10000/c.prior_events):null;
 const renewal=c.renewal_date===null?null:days(today,c.renewal_date);
 const basic={customer_ref:c.customer_ref,profile_version:c.version,source_ref:c.source_ref,usage_evidence_ref:c.usage_evidence_ref,renewal_evidence_ref:c.renewal_evidence_ref,open_case_ref:c.open_case_ref,cancellation_request_ref:c.cancellation_request_ref,prior_events:c.prior_events,current_events:c.current_events,decline_bps:decline,days_to_renewal:renewal,contact_permission:c.contact_permission};
 const result=(state,reasons,next_action=null)=>({...basic,state,reasons,next_action});
 // Serve cancellation or unresolved issue before considering promotional outreach.
 if(c.cancellation_request_ref!==null)return result("CANCELLATION_SUPPORT_REVIEW",["CANCELLATION_REQUEST"],"REVIEW_CANCELLATION_SUPPORT");
 if(c.open_case_ref!==null)return result("SERVICE_RECOVERY_REVIEW",["OPEN_ESCALATED_CASE"],"REVIEW_OPEN_CASE");
 if(c.subscription_status!=="ACTIVE")return result("NO_ALERT",["INACTIVE_SUBSCRIPTION"]);
 if(renewal<0)return result("DATA_REVIEW",["RENEWAL_DATE_PAST"]);
 if(!enough)return result("NO_ALERT",["INSUFFICIENT_USAGE_BASELINE"]);
 // Exact threshold comparison; displayed basis points are floored.
 const signal=(c.prior_events-c.current_events)*10000>=p.decline_threshold_bps*c.prior_events&&renewal<=p.renewal_window_days;
 if(!signal)return result("NO_ALERT",["RULE_NOT_MET"]);
 const blocks=[];
 if(c.contact_permission!=="ALLOWED")blocks.push("CONTACT_PERMISSION_NOT_ALLOWED");
 if(c.last_retention_contact!==null&&days(c.last_retention_contact,today)<p.cooldown_days)blocks.push("CONTACT_COOLDOWN");
 if(c.active_outreach)blocks.push("EXISTING_OUTREACH");
 if(blocks.length)return result("CONTACT_SUPPRESSED",blocks);
 return result("RETENTION_OPPORTUNITY_DRAFT",["USAGE_DECLINE_AND_RENEWAL_WINDOW"],"REVIEW_ADOPTION_HELP");
});
const names=["RETENTION_OPPORTUNITY_DRAFT","CONTACT_SUPPRESSED","SERVICE_RECOVERY_REVIEW","CANCELLATION_SUPPORT_REVIEW","NO_ALERT","DATA_REVIEW"];
s.plan={rows,counts:Object.fromEntries(names.map(n=>[n,rows.filter(r=>r.state===n).length]))};
return emit();
