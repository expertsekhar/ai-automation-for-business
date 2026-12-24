// Simulated untrusted model output: no API call. Return only approved excerpt.
let reason=s.reason,answer=null,citations=[];
if(s.status==="PENDING"){
 const m=s.mock_model;
 if(!obj(m)||Object.keys(m).length!==1||!Array.isArray(m.citations)||m.citations.length!==1||typeof m.citations[0]!=="string"||s.allowed.length!==1||m.citations[0]!==s.allowed[0].citation)reason="model_output_rejected";
 else {const p=s.allowed[0];answer=p.excerpt;citations=[{id:p.citation,effective:p.effective,retire:p.retire}];}
}
return [{json:{status:answer===null?"ESCALATE":"GROUNDED_POLICY_EXCERPT",reason:answer===null?reason:null,answer,citations,disclaimer:"General fictional policy information only; contact HR for a case-specific answer.",external_write_permitted:false,decision:null,api_called:false}}];
