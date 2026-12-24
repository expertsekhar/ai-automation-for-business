const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const wf = JSON.parse(fs.readFileSync(path.join(root,'W01_Business_Enquiry_Triage.json'),'utf8'));
function codeNode(name, input) {
  const node = wf.nodes.find(n => n.name === name);
  assert.ok(node && node.type === 'n8n-nodes-base.code');
  return new Function('$input', node.parameters.jsCode)({all: () => input});
}
const items = codeNode('Seed Synthetic Enquiries', [{json:{}}]);
const decisions = codeNode('Classify and Guard', items);
const expected = ['SALES','BILLING','SUPPORT','REVIEW','REVIEW','REVIEW','REVIEW','DUPLICATE','REVIEW'];
assert.deepEqual(decisions.map(d => d.json.route), expected);
assert.deepEqual(decisions.map(d => d.json.reason),
 ['single_rule_match','single_rule_match','single_rule_match','ambiguous','no_match','risk_signal','invalid_input','duplicate_in_batch','risk_signal']);
const summary = codeNode('Summarize Decisions', decisions)[0].json;
assert.equal(summary.total, 9);
assert.deepEqual(summary.counts,{ROUTE:3,REVIEW:5,DUPLICATE:1});
assert.equal(decisions[5].json.priority, 'HIGH');
assert.equal(decisions[8].json.priority, 'HIGH');
assert.ok(!JSON.stringify(summary).includes('message'));
const extra = [
 [{id:'E010',message:'A demo please'},'SALES','single_rule_match'],
 [{id:'E011',message:'This is an outage'},'SUPPORT','single_rule_match'],
 [{id:'E012',message:'Refund payment requested'},'BILLING','single_rule_match'],
 [{id:'E013',message:'Refund after outage'},'REVIEW','ambiguous'],
 [{id:'E014',message:'   '},'REVIEW','invalid_input'],
 [{id:'XXX',message:'Demo'},'REVIEW','invalid_id'],
 [{id:'E015',message:'a'.repeat(501)},'REVIEW','invalid_input'],
 [{id:'E016',message:'My password was reset'},'REVIEW','risk_signal'],
 [{id:'E017',message:'Can you help?'},'REVIEW','no_match'],
 [{id:'E018',message:null},'REVIEW','invalid_input'],
];
for (const [json,route,reason] of extra) {
  const d = codeNode('Classify and Guard',[{json}])[0].json;
  assert.equal(d.route,route); assert.equal(d.reason,reason);
}
assert.equal(wf.active,false);
assert.equal(wf.nodes.length,4);
for (const [name,con] of Object.entries(wf.connections)) {
  assert.ok(wf.nodes.some(n=>n.name===name));
  assert.ok(wf.nodes.some(n=>n.name===con.main[0][0].node));
}
console.log(JSON.stringify(summary,null,2));
console.log('PASS: 9 fixture decisions; 10 additional edge cases; summary, guard and graph checks.');
