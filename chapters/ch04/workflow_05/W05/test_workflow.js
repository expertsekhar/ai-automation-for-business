const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=n=>JSON.parse(fs.readFileSync(__dirname+'/'+n));
const wf=read('W05_Webhook_Customer_Enquiry.json'),manual=read('W05_Manual_Fixture_Test.json');
const code=wf.nodes[1].parameters.jsCode;
assert.equal(code,manual.nodes[2].parameters.jsCode);
assert.equal(wf.active,false);
assert.equal(manual.active,false);
assert.equal(wf.connections['Authenticated Enquiry'].main[0][0].node,'Validate and Route');
assert.equal(manual.connections['Manual Trigger'].main[0][0].node,'Seed Synthetic Enquiries');
assert.equal(manual.connections['Seed Synthetic Enquiries'].main[0][0].node,'Validate and Route');
assert.equal(wf.nodes[0].credentials,undefined);
assert.equal(wf.nodes[0].parameters.authentication,'headerAuth');
assert.equal(wf.nodes[0].parameters.httpMethod,'POST');
assert.equal(wf.nodes[0].parameters.responseMode,'lastNode');
assert.equal(wf.nodes[0].parameters.responseData,'firstEntryJson');
function run(items){
 return JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+code+'\n})()',{$input:{all:()=>items.map(json=>({json}))}},{timeout:2000}))).map(x=>x.json);
}
const bodies=read('fixtures.json');
const seeded=vm.runInNewContext('(function(){'+manual.nodes[1].parameters.jsCode+'\n})()');
assert.deepEqual(JSON.parse(JSON.stringify(seeded)).map(x=>x.json.body),bodies);
const results=run(bodies.map(body=>({body,headers:{'x-lab-key':'secret-fixture'}})));
const reasons=['invalid_category','invalid_message','invalid_identifier','unexpected_or_missing_fields'];
for(let i=0;i<4;i++){
 assert.deepEqual(results[i],{status:'RECEIVED_FOR_REVIEW',enquiry_id:bodies[i].enquiry_id,proposed_queue:['SALES_REVIEW','SUPPORT_REVIEW','BILLING_REVIEW','GENERAL_REVIEW'][i],ticket_created:false});
 assert.deepEqual(results[i+4],{status:'REJECTED',reason:reasons[i],ticket_created:false});
}
assert(!JSON.stringify(results).includes('secret-fixture'));
console.log('PASS all 8 fixture cases: 4 review receipts, 4 rejected');
const v=bodies[0];
const cases=[
 ['missing body',{},'invalid_body'],
 ['null',{body:null},'invalid_body'],
 ['array',{body:[v]},'invalid_body'],
 ['unexpected field',{body:{...v,privileged:true}},'unexpected_or_missing_fields'],
 ['missing ID',{body:{category:v.category,customer_ref:v.customer_ref,message:v.message}},'unexpected_or_missing_fields'],
 ['invalid customer',{body:{...v,customer_ref:'C-?'}},'invalid_identifier'],
 ['lowercase category',{body:{...v,category:'sales'}},'invalid_category'],
 ['prototype category',{body:{...v,category:'constructor'}},'invalid_category'],
 ['numeric message',{body:{...v,message:123}},'invalid_message'],
 ['too long',{body:{...v,message:'a'.repeat(2001)}},'invalid_message']
];
for(const [name,env,reason] of cases){
 assert.deepEqual(run([env])[0],{status:'REJECTED',reason,ticket_created:false});
 console.log('PASS '+name);
}
const boundary=run([{body:{...v,message:'x'.repeat(2000)}}])[0];
assert.equal(boundary.status,'RECEIVED_FOR_REVIEW');
const repeat=run([{body:v},{body:v}]);assert.deepEqual(repeat[0],repeat[1]);
console.log('PASS length boundary and repeat preview (not durable deduplication)');
console.log('20 cases/checks; offline JavaScript verified; HTTP, auth and live n8n not executed.');
