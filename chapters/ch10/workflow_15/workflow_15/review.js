// Check each specialist result against authoritative, scoped fixture records.
if(!charge("review",1))return done();
for(const [role,metric] of Object.entries(spec)){
 const actual=s.results[role], e=eligible(metric);
 if(!actual||actual.metric!==metric||!Array.isArray(actual.citations)){fail("missing_or_invalid_result:"+role);break;}
 const values=[...new Set(e.map(a=>a.value))];
 if(values.length>1){fail("conflicting_evidence:"+role);break;}
 if(values.length!==1||new Set(e.map(a=>a.origin)).size<2){fail("insufficient_evidence:"+role);break;}
 if(actual.status!=="SUPPORTED"||actual.value!==values[0]||
    JSON.stringify(actual.citations)!==JSON.stringify(e.map(a=>a.id))){fail("invalid_claim_or_citation:"+role);break;}
}
if(!s.hold){
 s.status="READY_FOR_HUMAN_REVIEW";
 s.brief={request_id:s.request.id,as_of:s.request.as_of,claims:Object.values(s.results),synthetic:true};
}
return done();
