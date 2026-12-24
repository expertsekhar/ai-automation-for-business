// Offline provider simulator. Scenarios are injected by the builder,
// not accepted from the incoming document. No network call is made.
const MAX_ATTEMPTS = 2;
function simulatedProvider(eventId, attempt) {
  const plan = SCENARIOS[eventId] || [{kind:'unavailable'}];
  return plan[Math.min(attempt-1, plan.length-1)];
}
function parseTemplate(text) {
  const m = /^REQ=(PR-[0-9]{3}); SKU=([A-Z][A-Z0-9-]{1,15}); QTY=([1-9][0-9]{0,3}); UNIT_MINOR=([1-9][0-9]{0,7}); CURRENCY=(INR|USD)$/.exec(text);
  if (!m || m[0] !== text) return null;
  return {request_id:m[1], sku:m[2], quantity:Number(m[3]),
    unit_price_minor:Number(m[4]), currency:m[5]};
}
return $input.all().map(i => {
  const r = i.json;
  const base = {row:r.row,event_id:r.event_id};
  if (r.state !== 'READY')
    return {json:{...base,state:r.state,reason:r.reason,
      provider:'none',attempts:0}};
  for (let attempts=1; attempts<=MAX_ATTEMPTS; attempts++) {
    const res = simulatedProvider(r.event_id,attempts);
    if (res.kind === 'ok') {
      return {json:{...base,state:'CANDIDATE',provider:'mock',
        attempts,candidate:res.value}};
    }
    if (res.kind !== 'transient')
      return {json:{...base,state:'REVIEW',provider:'mock',
        attempts,reason:'provider_'+(['refusal','auth','unavailable'].includes(res.kind)?res.kind:'unexpected')}};
    if (attempts === MAX_ATTEMPTS) {
      const candidate = parseTemplate(r.text);
      if (candidate)
        return {json:{...base,state:'CANDIDATE',
          provider:'template',attempts,candidate}};
      return {json:{...base,state:'REVIEW',provider:'template',
        attempts,reason:'fallback_no_match'}};
    }
  }
});
