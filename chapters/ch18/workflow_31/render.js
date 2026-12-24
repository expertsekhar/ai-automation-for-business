let reason=s.reason,draft=null;
if(s.status==="PENDING"){
 const m=s.mock_model,ids=s.plan.courses.map(c=>c.course_id);
 if(!obj(m)||Object.keys(m).length!==1||!Array.isArray(m.course_ids)||m.course_ids.length!==ids.length||m.course_ids.some((x,i)=>x!==ids[i]))reason="model_output_rejected";
 else draft=s.plan;
}
return [{json:{status:draft===null?"ESCALATE":"ROADMAP_DRAFT",reason:draft===null?reason:null,roadmap:draft,disclaimer:"Optional learning suggestions only. Review with your learning support team.",api_called:false,enrolled:false,external_write_permitted:false,employment_decision:null}}];
