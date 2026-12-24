const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W08_Automated_Document_Processing.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const exec=(i,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[i].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
assert.equal(wf.active,false);
for(let i=0;i<4;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const run=f=>exec(4,exec(3,exec(2,[{json:f}])))[0].json;
let count=0;
function check(name,fn){fn();count++;console.log('PASS '+name);}
const base=run(fixture);
const mutate=fn=>{let f=structuredClone(fixture);fn(f);return run(f)};
const decision=(o,id)=>o.decisions.find(d=>d.id===id);
check('baseline counts',()=>{
 assert.deepEqual(base.summary,{unique_documents:6,ready:2,review:4,batches:2});
 assert.equal(base.input_rows,8);assert.equal(base.exact_duplicate_rows,1);
 assert.deepEqual(base.batches,[['D-001','D-002','D-003'],['D-004','D-005','D-006']]);
 assert.equal(base.posting_permitted,false);
});
check('valid decision',()=>assert.equal(decision(base,'D-001').proposed.total_minor,118000));
for(const [id,reason] of [['D-002','invalid_vendor'],['D-003','total_mismatch'],['D-004','document_identity_conflict'],['D-005','confidence_review']]){
 check(id+' '+reason,()=>{const d=decision(base,id);assert.deepEqual(d.reasons,[reason]);assert.equal(d.proposed,null);});
}
for(const [name,fn,reason] of [
 ['incomplete batch',f=>f.complete=false,'incomplete_batch'],
 ['invalid batch size',f=>f.batch_size=0,'invalid_batch'],
 ['oversized batch size',f=>f.batch_size=101,'invalid_batch'],
 ['bad collection',f=>f.documents=null,'invalid_batch'],
 ['invalid identity',f=>f.documents[0].id='bad','invalid_document_id'],
 ['nested payload',f=>f.documents[0].vendor={},'invalid_field_shape'],
 ['more than 1000 rows',f=>f.documents=Array(1001).fill(f.documents[0]),'invalid_batch']
])check(name,()=>assert.deepEqual(mutate(fn),{status:'HOLD',reason,posting_permitted:false}));
for(const [name,fn,reason] of [
 ['unsupported currency',d=>d.currency='USD','unsupported_currency'],
 ['invalid invoice',d=>d.invoice='invalid','invalid_invoice_id'],
 ['negative amount',d=>d.tax_minor=-1,'invalid_amount'],
 ['fractional amount',d=>d.net_minor=100.1,'invalid_amount'],
 ['confidence out of range',d=>d.confidence=1.1,'confidence_review'],
 ['zero total',d=>d.total_minor=0,'invalid_amount']
])check(name,()=>assert.ok(decision(mutate(f=>fn(f.documents[7])),'D-006').reasons.includes(reason)));
check('duplicate business key across document IDs',()=>{
 const o=mutate(f=>{f.documents[7].vendor='V-001';f.documents[7].invoice='INV-101';});
 for(const id of ['D-001','D-006'])assert.ok(decision(o,id).reasons.includes('duplicate_business_key'));
});
check('business key collision with conflicted document',()=>{
 const o=mutate(f=>{f.documents[7].vendor='V-002';f.documents[7].invoice='INV-104';});
 assert.ok(decision(o,'D-006').reasons.includes('duplicate_business_key'));
});
check('batch size one',()=>{const o=mutate(f=>f.batch_size=1);assert.equal(o.summary.batches,6);assert.deepEqual(o.decisions,base.decisions)});
check('empty certified batch',()=>assert.deepEqual(mutate(f=>f.documents=[]).summary,{unique_documents:0,ready:0,review:0,batches:0}));
check('reverse order',()=>assert.deepEqual(mutate(f=>f.documents.reverse()),base));
check('deterministic replay',()=>assert.deepEqual(run(fixture),base));
console.log(count+' scenarios passed. Embedded Code nodes tested with mocked n8n input; no live n8n or real documents.');
