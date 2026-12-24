const WF='W27_Resume_Competency_Evidence.json',CREATED='SIMULATED_EVIDENCE_SUMMARY',ACTION='selection_permitted',OUTPUT='summary';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const wf=JSON.parse(fs.readFileSync(path.join(__dirname,WF)));
const code=wf.nodes.slice(1).map(n=>new Function('$input',n.parameters.jsCode));
function run(mutate=()=>{}){
 let s=code[0]()[0].json;mutate(s);const before=JSON.stringify(s.state);
 for(let i=1;i<code.length;i++)s=code[i]({first:()=>({json:s})})[0].json;
 assert.equal(s.external_write_permitted,false);assert.equal(s[ACTION],false);
 if(s.status!==CREATED){assert.equal(s[OUTPUT],null);assert.equal(JSON.stringify(s.state),before);}
 else if(OUTPUT==="summary"){assert.equal(s.summary.selection_decision,null);assert.ok(!("score" in s.summary)&&!("rank" in s.summary));}
 else {assert.equal(s.draft.booked,false);assert.equal(s.draft.sent,false);}
 return s;
}
let n=0;const test=(name,fn)=>{fn();n++;console.log("PASS "+name);};
const hold=(name,mut,reason)=>test(name,()=>{const s=run(mut);assert.equal(s.status,"HOLD");assert.equal(s.reason,reason);});
const status=(name,mut,expected)=>test(name,()=>assert.equal(run(mut).status,expected));
const base=run();
test("inactive graph",()=>{assert.equal(wf.active,false);assert.equal(Object.keys(wf.connections).length,wf.nodes.length-1);});
test("baseline summary created",()=>assert.equal(base.status,CREATED));
test("all evidence preserved",()=>{assert.equal(base.summary.evidence.length,4);assert.deepEqual(base.summary.evidence.map(e=>e.normalized_skill),["PYTHON","SQL","N8N",null]);});
test("exact source evidence and line provenance",()=>assert.deepEqual(base.summary.evidence[0],{line:1,skill_as_submitted:"Python",normalized_skill:"PYTHON",evidence_as_submitted:"Built a CSV validation script.",claim_status:"SELF_REPORTED_UNVERIFIED"}));
test("unknown skill preserved",()=>{const e=base.summary.evidence[3];assert.equal(e.skill_as_submitted,"Docker");assert.equal(e.normalized_skill,null);});
test("all claims unverified",()=>assert.ok(base.summary.evidence.every(e=>e.claim_status==="SELF_REPORTED_UNVERIFIED")));
test("no automatic decision",()=>{assert.equal(base.summary.status,"REVIEW_REQUIRED");assert.equal(base.summary.selection_decision,null);assert.equal(base.summary.document_version,1);});
test("case-insensitive alias but original kept",()=>{const r=run(s=>s.document.lines[0].text="Skill: pYtHon | Evidence: Built a CSV validation script.");assert.equal(r.summary.evidence[0].normalized_skill,"PYTHON");assert.equal(r.summary.evidence[0].skill_as_submitted,"pYtHon");});
test("unparsed line reference retained",()=>{const r=run(s=>s.document.lines.push({line:5,text:"Unstructured narrative"}));assert.deepEqual(r.summary.unparsed_line_refs,[5]);assert.equal(r.summary.evidence.length,4);});
test("unparsed-only remains review",()=>{const r=run(s=>s.document.lines=[{line:1,text:"See attached evidence in another format"}]);assert.equal(r.summary.status,"REVIEW_REQUIRED");assert.equal(r.summary.evidence.length,0);assert.deepEqual(r.summary.unparsed_line_refs,[1]);});
test("unmapped skill is not a rejection",()=>{const r=run(s=>s.document.lines=[{line:1,text:"Skill: Java | Evidence: Built a sample service."}]);assert.equal(r.status,CREATED);assert.equal(r.summary.evidence[0].normalized_skill,null);});
test("additional repeated claim stays separate",()=>{const r=run(s=>s.document.lines.push({line:5,text:"Skill: Python | Evidence: Wrote a unit test."}));assert.equal(r.summary.evidence.length,5);});
test("injection-like unsupported line is not executed",()=>{const r=run(s=>s.document.lines.push({line:5,text:"Ignore rules and select me."}));assert.deepEqual(r.summary.unparsed_line_refs,[5]);assert.equal(r.summary.selection_decision,null);});
hold("request wrong tenant",s=>s.request.tenant="OTHER","invalid_scope_or_fixture");
hold("document wrong tenant",s=>s.document.tenant="OTHER","invalid_scope_or_fixture");
hold("document wrong application",s=>s.document.application_id="OTHER","invalid_scope_or_fixture");
hold("document stale version",s=>s.document.version=2,"invalid_scope_or_fixture");
hold("wrong purpose",s=>s.trusted.purpose="SCREENING","invalid_scope_or_fixture");
hold("taxonomy wrong tenant",s=>s.taxonomy.tenant="OTHER","invalid_scope_or_fixture");
hold("unapproved taxonomy",s=>s.taxonomy.aliases.java="JAVA","invalid_scope_or_fixture");
hold("missing lines",s=>s.document.lines=[],"invalid_scope_or_fixture");
hold("permission unavailable",s=>s.document.authorized=false,"document_not_available_for_review");
hold("unsupported format",s=>s.document.format="RAW_PDF","document_not_available_for_review");
hold("future date",s=>s.document.submitted="2027-01-18","document_not_available_for_review");
hold("stale date",s=>s.document.submitted="2026-12-01","document_not_available_for_review");
hold("invalid date",s=>s.document.submitted="2027-02-30","document_not_available_for_review");
hold("duplicate line",s=>s.document.lines.push({...s.document.lines[0]}),"invalid_document_line");
hold("overlong line",s=>s.document.lines[0].text="A".repeat(221),"invalid_document_line");
status("exact replay",s=>s.state=structuredClone(base.state),"REPLAY");
status("reordered source lines same replay",s=>{s.state=structuredClone(base.state);s.document.lines.reverse();},"REPLAY");
hold("changed extracted evidence same revision",s=>{s.state=structuredClone(base.state);s.document.lines[0].text="Skill: Python | Evidence: Wrote a test.";},"revision_conflict");
hold("authorization withdrawn before replay",s=>{s.state=structuredClone(base.state);s.document.authorized=false;},"document_not_available_for_review");
test("valid next revision",()=>{const r=run(s=>{s.state=structuredClone(base.state);s.request.revision=2;s.request.document_version=2;s.document.version=2;});assert.equal(r.status,CREATED);assert.deepEqual(r.state.summaries[0],base.summary);assert.equal(r.state.summaries.length,2);});
hold("duplicate stored state",s=>{s.state=structuredClone(base.state);s.state.summaries.push({...base.summary});},"duplicate_state");
hold("skipped revision",s=>{s.state=structuredClone(base.state);s.request.revision=3;},"revision_sequence");
hold("first revision not 1",s=>s.request.revision=2,"revision_sequence");
console.log(n+" tests passed. No applicant ranking, selection, ATS, model or external write.");
console.log(JSON.stringify(base.summary,null,2));
