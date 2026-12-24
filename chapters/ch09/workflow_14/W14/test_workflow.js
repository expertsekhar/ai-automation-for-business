const WF='W14_Document_and_Policy_Search';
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
check('baseline ranked and scoped',()=>{
 assert.equal(base.verdict,'RESULTS_FOR_REVIEW');assert.equal(base.indexed_chunks,4);assert.equal(base.searchable_chunks,2);assert.equal(base.publication_permitted,false);
 assert.deepEqual(base.results.map(e=>e.citation),['TRV-101:v2:S01','TRV-101:v2:S02']);
 assert.equal(base.results[0].lexical_rank,1);assert.equal(base.results[0].vector_rank,1);assert.equal(base.results[0].rrf,0.032787);
 assert.match(base.results[0].quote,/30 days/);
});
check('exact code filtered to no match',()=>{const r=mutate(f=>f.request.query='TRV-999 travel');assert.equal(r.verdict,'NO_MATCH');assert.equal(r.searchable_chunks,0)});
check('foreign document code not exposed',()=>assert.equal(mutate(f=>f.request.query='TRV-707 travel').verdict,'NO_MATCH'));
check('restricted document code not exposed',()=>assert.equal(mutate(f=>f.request.query='FIN-401 travel').verdict,'NO_MATCH'));
check('draft document code not exposed',()=>assert.equal(mutate(f=>f.request.query='TRV-909 travel').verdict,'NO_MATCH'));
check('general synonym search',()=>{const r=mutate(f=>f.request.query='travel expense claim deadline');assert.equal(r.results[0].citation,'TRV-101:v2:S01');assert.equal(r.searchable_chunks,4)});
check('unrelated question returns no match',()=>assert.equal(mutate(f=>f.request.query='quantum physics').verdict,'NO_MATCH'));
check('stopword only',()=>assert.equal(mutate(f=>f.request.query='the and a').verdict,'NO_MATCH'));
check('result cap',()=>assert.equal(mutate(f=>f.request.top_k=1).results.length,1));
check('historical version',()=>{const r=mutate(f=>f.request.as_of='2026-12-23');assert.equal(r.results[0].citation,'TRV-101:v1:S01');assert.match(r.results[0].quote,/60 days/)});
check('future effective boundary',()=>{const r=mutate(f=>f.request.as_of='2027-02-01');assert.equal(r.results[0].citation,'TRV-101:v3:S01');assert.match(r.results[0].quote,/45 days/)});
check('empty corpus',()=>{const r=mutate(f=>f.documents=[]);assert.equal(r.verdict,'NO_MATCH');assert.equal(r.indexed_chunks,0)});
check('exact source quotes and rank fusion arithmetic',()=>{for(const e of base.results){const d=fixture.documents.find(d=>d.doc_id===e.doc_id&&d.version===e.version);assert.equal(e.quote,d.sections.find(s=>e.citation.endsWith(s.section_id)).text);assert.equal(e.rrf,+((e.lexical_rank?1/(60+e.lexical_rank):0)+(e.vector_rank?1/(60+e.vector_rank):0)).toFixed(6))}});
console.log(count+' scenarios passed. Actual local BM25, concept-vector cosine and reciprocal rank fusion; no trained embeddings, live n8n or external vector store.');
