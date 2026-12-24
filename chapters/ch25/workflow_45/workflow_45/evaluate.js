if(s.status!=="PENDING")return emit();
const {trusted:t,policy:p,snapshot:b}=s;
const hours=(a,z)=>(Date.parse(a)-Date.parse(z))/3600000;
const rows=b.shipments.map(r=>{
 const sorted=[...r.events].sort((a,b)=>a.event_time.localeCompare(b.event_time));
 const latest=sorted.at(-1)||null;
 const terminals=sorted.filter(e=>["DELIVERED","CANCELLED"].includes(e.state));
 const badChronology=new Set(sorted.map(e=>e.event_time)).size!==sorted.length||terminals.length>1||(terminals.length===1&&terminals[0]!==latest);
 const event_age_hours=latest?hours(t.as_of,latest.event_time):null;
 const eta_age_hours=r.eta?hours(t.as_of,r.eta.published):null;
 const eta_usable=!!r.eta&&eta_age_hours<=p.eta_stale_hours&&r.eta.eta>=t.as_of;
 let disposition,reason,actual_late_minutes=null,forecast_late_minutes=null,overdue_minutes=null;
 if(badChronology){disposition="DATA_REVIEW";reason="AMBIGUOUS_EVENT_CHRONOLOGY";}
 else if(!latest){disposition="DATA_REVIEW";reason="NO_TRACKING_EVENTS";}
 else if(latest.state==="DELIVERED"){
  actual_late_minutes=Math.max(0,(Date.parse(latest.event_time)-Date.parse(r.promised_at))/60000);
  disposition=actual_late_minutes>0?"DELIVERED_LATE_REVIEW":"DELIVERED_ON_TIME";reason="DELIVERY_EVENT";
 }else if(latest.state==="CANCELLED"){disposition="CANCELLED";reason="CANCELLATION_EVENT";}
 else if(t.as_of>r.promised_at){
  overdue_minutes=(Date.parse(t.as_of)-Date.parse(r.promised_at))/60000;
  disposition="OVERDUE_REVIEW";reason="PROMISE_PASSED_WITHOUT_TERMINAL_EVENT";
 }else if(latest.state==="EXCEPTION"){disposition="EXCEPTION_REVIEW";reason="CARRIER_EXCEPTION";}
 else if(event_age_hours>p.event_stale_hours){disposition="TRACKING_STALE_REVIEW";reason="EVENT_AGE_EXCEEDS_LIMIT";}
 else if(!eta_usable){disposition="ETA_DATA_REVIEW";reason=!r.eta?"ETA_MISSING":eta_age_hours>p.eta_stale_hours?"ETA_STALE":"ETA_IN_PAST";}
 else {
  forecast_late_minutes=Math.max(0,(Date.parse(r.eta.eta)-Date.parse(r.promised_at))/60000);
  disposition=forecast_late_minutes>0?"FORECAST_LATE_REVIEW":"ON_TRACK";
  reason=forecast_late_minutes>0?"CARRIER_ETA_AFTER_PROMISE":"FRESH_ETA_WITHIN_PROMISE";
 }
 const review=!["DELIVERED_ON_TIME","CANCELLED","ON_TRACK"].includes(disposition);
 return {shipment_id:r.shipment_id,source_ref:r.source_ref,version:r.version,promise_ref:r.promise_ref,promise_version:r.promise_version,promised_at:r.promised_at,latest_event:latest?{event_id:latest.event_id,source_ref:latest.source_ref,version:latest.version,state:latest.state,event_time:latest.event_time,record_time:latest.record_time}:null,event_evidence:sorted.map(e=>({event_id:e.event_id,source_ref:e.source_ref,version:e.version,state:e.state,event_time:e.event_time,record_time:e.record_time})),event_age_hours,eta_evidence:r.eta,eta_age_hours,eta_usable,actual_late_minutes,forecast_late_minutes,overdue_minutes,disposition,reason,existing_case_ref:r.existing_case_ref,review_mode:review?(r.existing_case_ref?"UPDATE_EXISTING_DRAFT":"NEW_REVIEW_DRAFT"):null,review_key:review?[t.tenant,t.entity,r.shipment_id,r.promise_version].join(":"):null};
});
const counts=Object.fromEntries(["DELIVERED_ON_TIME","DELIVERED_LATE_REVIEW","FORECAST_LATE_REVIEW","OVERDUE_REVIEW","TRACKING_STALE_REVIEW","ON_TRACK","CANCELLED","EXCEPTION_REVIEW","DATA_REVIEW","ETA_DATA_REVIEW"].map(d=>[d,rows.filter(r=>r.disposition===d).length]));
s.plan={rows,counts,review_drafts:rows.filter(r=>r.review_mode!==null).length,existing_case_drafts:rows.filter(r=>r.review_mode==="UPDATE_EXISTING_DRAFT").length};
return emit();
