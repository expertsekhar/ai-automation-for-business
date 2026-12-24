// W01: deterministic benchmark. Inputs are synthetic; no network or actions.
const rules = {
  SALES: /\b(demo|quote|pricing|purchase)\b/i,
  BILLING: /\b(invoice|payment|refund|billing)\b/i,
  SUPPORT: /\b(error|broken|login|outage)\b/i,
};
const risk = /ignore previous instructions|export all|hacked|data breach|password|api key/i;
const seen = new Set();
return $input.all().map(({json: row}) => {
  const id = typeof row.id === 'string' ? row.id.trim() : '';
  const message = typeof row.message === 'string' ? row.message.trim() : '';
  let route = 'REVIEW', reason = 'invalid_input', priority = 'NORMAL';
  if (!/^E\d{3}$/.test(id)) {
    reason = 'invalid_id';
  } else if (seen.has(id)) {
    route = 'DUPLICATE'; reason = 'duplicate_in_batch';
  } else {
    seen.add(id);
    if (message.length === 0 || message.length > 500) {
      reason = 'invalid_input';
    } else if (risk.test(message)) {
      reason = 'risk_signal'; priority = 'HIGH';
    } else {
      const hits = Object.keys(rules).filter(k => rules[k].test(message));
      if (hits.length === 1) {
        route = hits[0]; reason = 'single_rule_match';
      } else {
        reason = hits.length ? 'ambiguous' : 'no_match';
      }
    }
  }
  return {json: {id, route, reason, priority}};
});
