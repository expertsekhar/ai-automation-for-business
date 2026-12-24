if(s.status!=="VALIDATED")return done();
const t=s.trusted,r=s.request,d=s.document,tax=s.taxonomy;
const evidence=[],unparsed_line_refs=[];
for(const x of d.lines.slice().sort((a,b)=>a.line-b.line)){
 const m=/^Skill: ([A-Za-z][A-Za-z0-9 +#.-]{0,39}) \| Evidence: ([A-Za-z0-9][A-Za-z0-9 ,.;()'-]{0,159})$/.exec(x.text);
 if(!m){unparsed_line_refs.push(x.line);continue;}
 const skill=m[1].trim(),alias=skill.toLowerCase();
 const normalized=Object.hasOwn(tax.aliases,alias)?tax.aliases[alias]:null;
 evidence.push({line:x.line,skill_as_submitted:skill,normalized_skill:normalized,evidence_as_submitted:m[2],claim_status:"SELF_REPORTED_UNVERIFIED"});
}
s.proposed={key:[t.tenant,r.summary_id,r.revision].join(":"),tenant:t.tenant,summary_id:r.summary_id,revision:r.revision,application_id:r.application_id,document_id:r.document_id,document_version:r.document_version,taxonomy_version:tax.version,policy:t.policy,evidence,unparsed_line_refs,status:"REVIEW_REQUIRED",selection_decision:null};
s.status="EXTRACTED";return done();
