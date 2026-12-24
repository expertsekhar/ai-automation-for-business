const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {startMock}=require('./mock_api'),{retrieve,readJson}=require('./retrieve');
(async()=>{
 const m=await startMock();
 try{
  const snapshot=await retrieve(m.base);
  const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
  assert.deepEqual(snapshot,fixture);
  assert.equal(m.requests(),4); // First 429, retry, next page, target.
  const wf=JSON.parse(fs.readFileSync(__dirname+'/W06_Automatic_CRM_Contact_Synchronization.json'));
  const exec=(n,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[n].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
  const plan=exec(3,exec(2,[{json:snapshot}]))[0].json;
  assert.deepEqual(plan.counts,{CREATE:1,UPDATE:1,NO_CHANGE:1,REVIEW:4});
  console.log('PASS loopback HTTP retrieval (429, retry, two pages, target) and preview');
  const response=await fetch(m.base+'/target',{method:'POST'});
  assert.equal(response.status,405);
  console.log('PASS mock refuses write method');
  await assert.rejects(readJson(m.base,'/contacts?cursor=absent'),/http_404/);
  console.log('PASS unknown cursor fails closed');
  await assert.rejects(readJson(m.base,'https://example.test/contacts'),/unapproved_endpoint/);
  console.log('PASS destinations outside fixed origin rejected before request');
  console.log('4 local HTTP scenarios passed; no external network or actual CRM.');
 }finally{m.server.closeAllConnections();await new Promise(resolve=>m.server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
