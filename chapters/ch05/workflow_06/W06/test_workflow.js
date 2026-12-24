const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W06_Automatic_CRM_Contact_Synchronization.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const exec=(n,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[n].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
const run=f=>exec(3,exec(2,[{json:f}]))[0].json;
assert.equal(wf.active,false); assert.equal(wf.nodes.length,4);
for(let i=0;i<3;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const base=run(fixture);
assert.equal(base.status,'PREVIEW_READY');
assert.equal(base.page_count,2);assert.equal(base.source_rows,8);
assert.equal(base.duplicates,1);assert.equal(base.unique_contacts,7);
assert.deepEqual(base.counts,{CREATE:1,UPDATE:1,NO_CHANGE:1,REVIEW:4});
assert.deepEqual(base.rows.map(r=>[r.contact_id,r.action,r.reason]),[
 ['C-001','UPDATE','newer_revision'],['C-002','CREATE','new_identity'],
 ['C-003','NO_CHANGE','same_revision_payload'],['C-004','REVIEW','stale_revision'],
 ['C-005','REVIEW','inactive_source'],['C-006','REVIEW','revision_conflict'],
 ['C-007','REVIEW','email_collision']]);
assert.equal(base.rows[0].expected_revision,1);
assert.equal(base.rows[1].expected_revision,null);
assert.equal(base.writes,0);
console.log('PASS baseline: 2 pages, 8 source rows, 1 duplicate, 7 identities; 1 create, 1 update, 1 no change, 4 review');
const cases=[
 ['source incomplete',f=>f.source_complete=false,'incomplete_source_or_target'],
 ['target incomplete',f=>f.target_complete=false,'incomplete_source_or_target'],
 ['no pages',f=>f.pages=[],'invalid_collection'],
 ['bad cursor',f=>f.pages[0].cursor='https://bad','invalid_page'],
 ['duplicate cursor',f=>f.pages[1].cursor=null,'duplicate_cursor'],
 ['broken next',f=>f.pages[0].next_cursor='missing','missing_page'],
 ['cycle',f=>f.pages[1].next_cursor='p2','cursor_cycle'],
 ['mixed snapshot',f=>f.pages[1].snapshot_id='SNAP-002','mixed_snapshot'],
 ['unreferenced page',f=>f.pages[0].next_cursor=null,'unreferenced_page'],
 ['invalid name',f=>f.pages[0].records[0].name=' ','invalid_source_contact'],
 ['invalid revision',f=>f.pages[0].records[0].revision='2','invalid_source_contact'],
 ['invalid email',f=>f.pages[0].records[0].email='not-an-email','invalid_source_contact'],
 ['conflicting source',f=>f.pages[1].records[3].name='Another','source_identity_conflict'],
 ['duplicate target',f=>f.target.push(f.target[0]),'duplicate_target_identity'],
 ['invalid target',f=>f.target[0].active='yes','invalid_target_contact']
];
for(const [name,change,reason] of cases){
 const f=structuredClone(fixture);change(f);
 assert.deepEqual(run(f),{status:'HOLD',reason,writes:0});console.log('PASS '+name);
}
let f=structuredClone(fixture);f.pages.reverse();assert.deepEqual(run(f),base);console.log('PASS cursor chain independent of array order');
f=structuredClone(fixture);f.pages=[{cursor:null,next_cursor:null,snapshot_id:'SNAP-001',records:[]}];
assert.equal(run(f).unique_contacts,0);assert.equal(run(f).status,'PREVIEW_READY');console.log('PASS certified empty snapshot');
f=structuredClone(fixture);f.pages[0].records[1].email=' BIMAl@EXAMPLE.TEST ';
assert.equal(run(f).duplicates,1);console.log('PASS lab normalization');
f=structuredClone(fixture);
for(const row of base.rows.filter(r=>['UPDATE','CREATE'].includes(r.action))){
 f.target=f.target.filter(c=>c.contact_id!==row.contact_id);f.target.push(row.proposed);
}
assert.deepEqual(run(f).counts,{CREATE:0,UPDATE:0,NO_CHANGE:3,REVIEW:4});
console.log('PASS hypothetical accepted changes yield no new creates/updates');
assert.deepEqual(run(fixture),base);console.log('PASS deterministic replay preview');
console.log('21 scenarios passed; live n8n runtime and real CRM not exercised.');
