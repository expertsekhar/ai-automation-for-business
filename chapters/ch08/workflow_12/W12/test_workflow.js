const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W12_Meeting_Preparation_Briefing_Agent.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const exec=(i,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[i].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
assert.equal(wf.active,false);assert.equal(wf.nodes.length,5);
for(let i=0;i<4;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const run=f=>exec(4,exec(3,exec(2,[{json:f}])))[0].json;
let count=0;const check=(name,fn)=>{fn();count++;console.log('PASS '+name)};
const base=run(fixture),mutate=fn=>{const f=structuredClone(fixture);fn(f);return run(f)};
check('baseline briefing',()=>{
 assert.equal(base.verdict,'READY_FOR_REVIEW');assert.equal(base.share_permitted,false);
 assert.deepEqual(base.summary,{eligible_notes:4,selected_notes:4,risks:1,decisions:1,action_candidates:1});
 assert.deepEqual(base.sections.RISK,[{source_id:'N-002',as_of:'2027-01-10',quote:'The rollback rehearsal is still pending.'}]);
 assert.deepEqual(base.agenda_proposals.map(e=>e.source_id),['N-003','N-004']);
 assert.deepEqual(Object.values(base.sections).flat().map(e=>e.source_id),['N-001','N-002','N-003','N-004']);
});
check('missing risk',()=>{const r=mutate(f=>f.mock_candidate.reference_ids=['N-001','N-003','N-004']);assert.equal(r.verdict,'REVIEW_INCOMPLETE');assert.deepEqual(r.missing_mandatory,['N-002']);assert.equal(r.share_permitted,false)});
check('missing decision',()=>{const r=mutate(f=>f.mock_candidate.reference_ids=['N-001','N-002','N-004']);assert.equal(r.verdict,'REVIEW_INCOMPLETE');assert.deepEqual(r.missing_mandatory,['N-003'])});
check('absent certified sources',()=>{const r=mutate(f=>{f.sources=[];f.mock_candidate.reference_ids=[]});assert.equal(r.verdict,'INSUFFICIENT_EVIDENCE');assert.equal(r.summary.eligible_notes,0)});
for(const [name,fn,reason] of [
 ['incomplete',f=>f.complete=false,'incomplete_snapshot'],
 ['invalid principal',f=>f.request.principal='EXEC-02','invalid_request'],
 ['invalid reference cap',f=>f.request.max_refs=100,'invalid_request'],
 ['invalid calendar date',f=>f.request.as_of='2027-02-30','invalid_request'],
 ['invalid source',f=>f.sources=null,'invalid_source'],
 ['invalid meeting participants',f=>f.meetings[0].participants=[''],'invalid_meeting'],
 ['duplicate meeting',f=>f.meetings.push(f.meetings[0]),'duplicate_source_id'],
 ['foreign meeting',f=>f.request.meeting_id='MT-002','meeting_not_authorized_or_missing'],
 ['missing meeting',f=>f.request.meeting_id='MT-999','meeting_not_authorized_or_missing'],
 ['meeting before cutoff',f=>f.request.as_of='2027-01-13','meeting_before_as_of'],
 ['invalid note category',f=>f.sources[0].kind='UNKNOWN','invalid_note'],
 ['invalid note date',f=>f.sources[0].date='2027-02-30','invalid_note'],
 ['duplicate source',f=>f.sources.push(f.sources[0]),'duplicate_source_id'],
 ['extra candidate send field',f=>f.mock_candidate.send=true,'invalid_candidate'],
 ['candidate run mismatch',f=>f.mock_candidate.run_id='R-011','candidate_scope_mismatch'],
 ['candidate meeting mismatch',f=>f.mock_candidate.meeting_id='MT-002','candidate_scope_mismatch'],
 ['duplicate candidate refs',f=>f.mock_candidate.reference_ids=['N-001','N-001'],'invalid_reference'],
 ['foreign owner reference',f=>f.mock_candidate.reference_ids=['N-005'],'invalid_reference'],
 ['foreign meeting reference',f=>f.mock_candidate.reference_ids=['N-006'],'invalid_reference'],
 ['future reference',f=>f.mock_candidate.reference_ids=['N-007'],'invalid_reference'],
 ['unknown reference',f=>f.mock_candidate.reference_ids=['N-099'],'invalid_reference'],
 ['reference cap exceeded',f=>f.request.max_refs=3,'invalid_reference'],
 ['empty selection',f=>f.mock_candidate.reference_ids=[],'empty_selection']
])check(name,()=>assert.deepEqual(mutate(fn),{status:'HOLD',reason,share_permitted:false}));
check('reverse source and candidate order',()=>assert.deepEqual(mutate(f=>{f.sources.reverse();f.mock_candidate.reference_ids.reverse()}),base));
check('deterministic replay',()=>assert.deepEqual(run(fixture),base));
console.log(count+' scenarios passed. Mocked n8n Code nodes only; no LLM, actual calendar, notes API or publication.');
