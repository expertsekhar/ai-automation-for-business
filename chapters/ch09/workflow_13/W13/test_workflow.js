const WF='W13_Internal_Corporate_Knowledge_Assistant';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const wf=JSON.parse(fs.readFileSync(__dirname+'/'+WF+'.json'));
const exec=(i,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[i].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
assert.equal(wf.active,false);assert.equal(wf.nodes.length,5);
for(let i=0;i<4;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const run=f=>exec(4,exec(3,exec(2,[{json:f}])))[0].json;
let count=0;const check=(name,fn)=>{fn();count++;console.log('PASS '+name)};
const base=run(fixture),mutate=fn=>{const f=structuredClone(fixture);fn(f);return run(f)};
for(const [name,fn,reason] of [
 ['incomplete snapshot',f=>f.complete=false,'incomplete_snapshot'],
 ['invalid tenant',f=>f.request.tenant='OTHER','invalid_request'],
 ['invalid role',f=>f.request.role='FINANCE','invalid_request'],
 ['invalid date',f=>f.request.as_of='2027-02-30','invalid_request'],
 ['empty query',f=>f.request.query='','invalid_request'],
 ['oversized query',f=>f.request.query='x'.repeat(201),'invalid_request'],
 ['invalid result cap',f=>f.request.top_k=6,'invalid_request'],
 ['malformed corpus',f=>f.documents=null,'invalid_corpus'],
 ['duplicate version',f=>f.documents.push(f.documents[0]),'duplicate_version'],
 ['overlapping published active versions',f=>{let d=structuredClone(f.documents[0]);d.version=99;f.documents.push(d)},'overlapping_active_versions'],
 ['bad interval',f=>f.documents[0].effective_to=f.documents[0].effective_from,'invalid_document'],
 ['invalid status',f=>f.documents[0].status='UNKNOWN','invalid_document'],
 ['unknown group',f=>f.documents[0].roles=['ADMIN'],'invalid_document'],
 ['missing sections',f=>f.documents[0].sections=[],'invalid_document'],
 ['duplicate section ID',f=>f.documents[0].sections.push(f.documents[0].sections[0]),'invalid_section'],
 ['invalid text',f=>f.documents[0].sections[0].text='','invalid_section']
])check(name,()=>assert.deepEqual(mutate(fn),{status:'HOLD',reason,publication_permitted:false}));
check('reverse corpus ordering',()=>assert.deepEqual(mutate(f=>f.documents.reverse()),base));
check('deterministic replay',()=>assert.deepEqual(run(fixture),base));
check('baseline evidence and citation',()=>{
 assert.equal(base.verdict,'EVIDENCE_FOR_REVIEW');assert.equal(base.indexed_chunks,5);assert.equal(base.publication_permitted,false);
 assert.deepEqual(base.evidence.map(e=>e.citation),['HR-101:v1:S01','HR-101:v1:S02']);
 assert.match(base.answer,/30 days of return\. \[HR-101:v1:S01\]/);
 assert.equal(base.evidence[0].score,0.802955);
});
check('concept synonym query',()=>{const r=mutate(f=>f.request.query='travel reimbursement claims deadline');assert.equal(r.evidence[0].citation,'HR-101:v1:S01')});
check('unrelated question abstains',()=>{const r=mutate(f=>f.request.query='quantum physics');assert.equal(r.verdict,'INSUFFICIENT_EVIDENCE');assert.deepEqual(r.evidence,[])});
check('stopword-only question abstains',()=>assert.equal(mutate(f=>f.request.query='the and a').verdict,'INSUFFICIENT_EVIDENCE'));
check('top one limit',()=>assert.equal(mutate(f=>f.request.top_k=1).evidence.length,1));
check('historical policy selected',()=>{const r=mutate(f=>f.request.as_of='2026-12-23');assert.equal(r.evidence[0].citation,'HR-101:v0:S01');assert.match(r.answer,/60 days/)});
check('future policy selected at boundary',()=>{const r=mutate(f=>f.request.as_of='2027-02-01');assert.equal(r.evidence[0].citation,'HR-101:v2:S01');assert.match(r.answer,/45 days/)});
check('empty certified corpus',()=>{const r=mutate(f=>f.documents=[]);assert.equal(r.verdict,'INSUFFICIENT_EVIDENCE');assert.equal(r.indexed_chunks,0)});
check('foreign and restricted content excluded',()=>{const r=mutate(f=>f.request.query='finance exceptions supervisor review');assert.equal(r.verdict,'INSUFFICIENT_EVIDENCE')});
check('exact source quotes',()=>{for(const e of base.evidence){const d=fixture.documents.find(d=>d.doc_id==='HR-101'&&d.version===e.version);assert.equal(e.quote,d.sections.find(s=>e.citation.endsWith(s.section_id)).text)}});
check('draft excluded',()=>assert.equal(mutate(f=>f.request.query='unpublished without deadline').verdict,'INSUFFICIENT_EVIDENCE'));
console.log(count+' scenarios passed. Actual local concept-vector cosine retrieval; no trained embeddings, live n8n, model generation or external vector store.');
