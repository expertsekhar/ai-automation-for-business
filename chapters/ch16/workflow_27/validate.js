s.status="VALIDATED";s.reason=null;s.summary=null;s.external_write_permitted=false;s.selection_permitted=false;
const t=s.trusted??{},r=s.request??{},d=s.document??{},tax=s.taxonomy??{};
const approved={python:"PYTHON",sql:"SQL",n8n:"N8N"};
if(!id(t.tenant)||!date(t.as_of)||t.policy!=="EVIDENCE-1"||t.purpose!=="APPLICATION_REVIEW"||r.tenant!==t.tenant||!id(r.summary_id)||!version(r.revision)||!id(r.application_id)||!id(r.document_id)||!version(r.document_version)||d.tenant!==t.tenant||d.application_id!==r.application_id||d.id!==r.document_id||d.version!==r.document_version||tax.tenant!==t.tenant||!version(tax.version)||!tax.aliases||JSON.stringify(Object.entries(tax.aliases).sort())!==JSON.stringify(Object.entries(approved).sort())||!Array.isArray(d.lines)||d.lines.length<1||d.lines.length>50||!Array.isArray(s.state?.summaries)){hold("invalid_scope_or_fixture");return done();}
if(d.authorized!==true||d.format!=="REDACTED_TEXT_DEMO"||!date(d.submitted)||day(t.as_of,d.submitted)<0||day(t.as_of,d.submitted)>30){hold("document_not_available_for_review");return done();}
const seen=new Set();
for(const x of d.lines){
 if(!version(x.line)||seen.has(x.line)||typeof x.text!=="string"||x.text.length<1||x.text.length>220){hold("invalid_document_line");return done();}seen.add(x.line);
}
return done();
