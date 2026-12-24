const WF='W28_Interview_Scheduling_Communication.json',CREATED='SIMULATED_INTERVIEW_DRAFT',ACTION='send_permitted',OUTPUT='draft';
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
test("draft created",()=>assert.equal(base.status,CREATED));
test("preferred first available slot",()=>{assert.equal(base.draft.start,"2027-01-21T10:00:00Z");assert.equal(base.draft.end,"2027-01-21T10:45:00Z");});
test("draft explicit not confirmed",()=>{assert.equal(base.draft.status,"REVIEW_REQUIRED");assert.ok(base.draft.body.includes("not a confirmed booking")&&base.draft.body.includes("accessible arrangement"));});
test("panel provenance",()=>{assert.deepEqual(base.draft.panel_ids,["PANEL-A","PANEL-B"]);assert.equal(base.draft.authorization_version,1);assert.equal(base.draft.panel_snapshot_id,"CAL-902");});
test("first preference free",()=>{const r=run(s=>s.panel.members[0].busy=[]);assert.equal(r.draft.start,"2027-01-20T10:00:00Z");});
test("touching busy endpoint allowed",()=>{const r=run(s=>s.panel.members[0].busy=[{start:"2027-01-20T09:30:00Z",end:"2027-01-20T10:00:00Z"}]);assert.equal(r.draft.start,"2027-01-20T10:00:00Z");});
test("candidate preference order preserved",()=>{const r=run(s=>{s.candidate.preferred_slots.reverse();s.panel.members[0].busy=[];});assert.equal(r.draft.start,"2027-01-21T10:00:00Z");});
hold("tenant mismatch",s=>s.request.tenant="OTHER","invalid_scope_or_request");
hold("unsupported duration",s=>s.request.duration_min=60,"invalid_scope_or_request");
hold("not human authorized",s=>s.authorization.status="AUTO_SELECTED","human_authorization_missing_or_expired");
hold("authorization wrong application",s=>s.authorization.application_id="OTHER","human_authorization_missing_or_expired");
hold("expired authorization",s=>s.authorization.expires=s.trusted.as_of,"human_authorization_missing_or_expired");
hold("candidate opt-out",s=>s.candidate.opt_in=false,"candidate_availability_missing_or_invalid");
hold("candidate wrong scope",s=>s.candidate.tenant="OTHER","candidate_availability_missing_or_invalid");
hold("duplicate candidate slot",s=>s.candidate.preferred_slots.push(s.candidate.preferred_slots[0]),"candidate_availability_missing_or_invalid");
hold("no candidate preferences",s=>s.candidate.preferred_slots=[],"candidate_availability_missing_or_invalid");
hold("invalid UTC input",s=>s.candidate.preferred_slots=["2027-02-30T10:00:00Z"],"candidate_availability_missing_or_invalid");
hold("panel expired",s=>s.panel.valid_until=s.trusted.as_of,"panel_snapshot_missing_or_stale");
hold("panel older than 2 hours",s=>s.panel.as_of="2027-01-17T06:59:59Z","panel_snapshot_missing_or_stale");
status("panel 2 hours inclusive",s=>s.panel.as_of="2027-01-17T07:00:00Z",CREATED);
hold("panel wrong requisition",s=>s.panel.requisition_id="OTHER","panel_snapshot_missing_or_stale");
hold("duplicate panel ID",s=>s.panel.members.push({...s.panel.members[0]}),"panel_snapshot_missing_or_stale");
hold("invalid interval",s=>s.panel.members[0].available[0].end=s.panel.members[0].available[0].start,"panel_snapshot_missing_or_stale");
hold("panel not available",s=>s.panel.members[0].available=[],"no_mutual_slot_manual_coordination");
hold("no slot meets notice",s=>s.candidate.preferred_slots=["2027-01-17T10:00:00Z"],"no_mutual_slot_manual_coordination");
hold("outside scheduling window",s=>s.candidate.preferred_slots=["2027-02-01T10:00:00Z"],"no_mutual_slot_manual_coordination");
hold("no option within authorization",s=>s.authorization.expires="2027-01-21T10:30:00Z","no_mutual_slot_manual_coordination");
hold("existing panel reservation conflicts",s=>{s.state.drafts=[{...base.draft,interview_id:"OTHER"}];},"no_mutual_slot_manual_coordination");
hold("malformed stored draft",s=>s.state.drafts=[{}],"invalid_calendar_draft_state");
status("exact replay",s=>s.state=structuredClone(base.state),"REPLAY");
hold("same revision changed slot",s=>{s.state=structuredClone(base.state);s.panel.members[0].busy=[];},"revision_conflict");
hold("revoke authorization before replay",s=>{s.state=structuredClone(base.state);s.authorization.status="REVOKED";},"human_authorization_missing_or_expired");
test("valid next revision preserves prior",()=>{const r=run(s=>{s.state=structuredClone(base.state);s.request.revision=2;s.panel.version=2;s.panel.members[0].busy=[];});assert.equal(r.status,CREATED);assert.deepEqual(r.state.drafts[0],base.draft);assert.equal(r.draft.start,"2027-01-20T10:00:00Z");});
hold("skipped revision",s=>{s.state=structuredClone(base.state);s.request.revision=3;},"revision_sequence");
hold("duplicate stored state",s=>{s.state=structuredClone(base.state);s.state.drafts.push({...base.draft});},"duplicate_state");
hold("first revision not 1",s=>s.request.revision=2,"revision_sequence");
console.log(n+" tests passed. No candidate decision, calendar booking, message or external write.");
console.log(JSON.stringify(base.draft,null,2));
