const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const wf=JSON.parse(fs.readFileSync(__dirname+'/W07_Multi_Source_Data_Consolidation.json'));
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
const exec=(n,items)=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+wf.nodes[n].parameters.jsCode+'\n})()',{$input:{all:()=>items}},{timeout:2000})));
const run=f=>exec(3,exec(2,[{json:f}]))[0].json;
assert.equal(wf.active,false);assert.equal(wf.nodes.length,4);
for(let i=0;i<3;i++)assert.equal(wf.connections[wf.nodes[i].name].main[0][0].node,wf.nodes[i+1].name);
assert.deepEqual(exec(1,[])[0].json,fixture);
const base=run(fixture);
assert.equal(base.status,'READY_FOR_REVIEW');
assert.deepEqual(base.input_counts,{accounts:3,invoices:6,tickets:5});
assert.deepEqual(base.diagnostics,{invoice_duplicates:1,ticket_duplicates:1,outside_period:1,void_in_period:1});
assert.deepEqual(base.totals,{issued_count:3,issued_minor:450000,open_tickets:2});
assert.deepEqual(base.rows,[
 {account_id:'A-001',segment:'SMB',issued_count:2,issued_minor:300000,open_tickets:2},
 {account_id:'A-002',segment:'ENTERPRISE',issued_count:1,issued_minor:150000,open_tickets:0},
 {account_id:'A-003',segment:'SMB',issued_count:0,issued_minor:0,open_tickets:0}]);
assert.equal(base.delivery_permitted,false);
assert.match(base.draft_text,/INR 4500\.00/);
console.log('PASS baseline: 3 accounts, 3 issued invoices INR 4500.00, 2 open tickets');
const cases=[
 ['incomplete accounts',f=>f.complete.accounts=false,'incomplete_snapshot'],
 ['incomplete invoices',f=>f.complete.invoices=false,'incomplete_snapshot'],
 ['incomplete tickets',f=>f.complete.tickets=false,'incomplete_snapshot'],
 ['invalid period',f=>f.period='2027-13','invalid_period_or_cutoff'],
 ['invalid cutoff',f=>f.as_of='2027-01-30','invalid_period_or_cutoff'],
 ['invalid array',f=>f.tickets=null,'invalid_collection'],
 ['invalid segment',f=>f.accounts[0].segment='UNKNOWN','invalid_account'],
 ['duplicate account',f=>f.accounts.push(f.accounts[0]),'duplicate_account'],
 ['foreign invoice',f=>f.invoices[0].account_id='A-999','orphan_invoice'],
 ['foreign ticket',f=>f.tickets[0].account_id='A-999','orphan_ticket'],
 ['invalid date',f=>f.invoices[0].issued_date='2027-02-30','invalid_invoice'],
 ['wrong currency',f=>f.invoices[0].currency='USD','invalid_invoice'],
 ['fractional minor',f=>f.invoices[0].amount_minor=1.5,'invalid_invoice'],
 ['negative minor',f=>f.invoices[0].amount_minor=-1,'invalid_invoice'],
 ['invoice conflict',f=>f.invoices[5].amount_minor++,'invoice_identity_conflict'],
 ['ticket conflict',f=>f.tickets[4].status='CLOSED','ticket_identity_conflict'],
 ['invalid ticket status',f=>f.tickets[0].status='WAITING','invalid_ticket']
];
for(const [name,change,reason] of cases){
 const f=structuredClone(fixture);change(f);
 assert.deepEqual(run(f),{status:'HOLD',reason,delivery_permitted:false});
 console.log('PASS '+name);
}
let f=structuredClone(fixture);f.invoices=[];f.tickets=[];
const z=run(f);assert.equal(z.rows.length,3);assert.deepEqual(z.totals,{issued_count:0,issued_minor:0,open_tickets:0});console.log('PASS zero facts preserve accounts');
f=structuredClone(fixture);f.accounts=[];f.invoices=[];f.tickets=[];
assert.equal(run(f).rows.length,0);console.log('PASS certified empty sources');
f=structuredClone(fixture);f.invoices.reverse();f.tickets.reverse();assert.deepEqual(run(f),base);console.log('PASS order-independent fact ingestion');
assert.deepEqual(run(fixture),base);console.log('PASS deterministic replay');
console.log('22 scenarios passed; live n8n runtime and third-party connectors not exercised.');
