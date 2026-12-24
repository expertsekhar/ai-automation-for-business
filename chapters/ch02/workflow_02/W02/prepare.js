// W02: deterministic event validation + simulated SLA clock.
// The URGENT flag is synthetic trusted metadata, not a text prediction.
const NOW = Date.parse('2027-01-15T12:00:00.000Z');
const seen = new Map();
const H = { NORMAL: 4, URGENT: 1 };
const risk = /ignore previous instructions|export all|password|api key|hacked|data breach/i;
function canonicalTime(v) {
  if (typeof v !== 'string') return null;
  const t = Date.parse(v);
  return Number.isFinite(t) && new Date(t).toISOString() === v ? t : null;
}
return $input.all().map(({json:r}) => {
  const id = typeof r.id === 'string' ? r.id : '';
  const thread = typeof r.thread === 'string' ? r.thread : '';
  let reason = null;
  let decision = 'CANDIDATE';
  let due_at = null, sla = 'NOT_EVALUATED';
  const at = canonicalTime(r.received_at);
  const priorityOK = typeof r.priority === 'string' && Object.hasOwn(H,r.priority);
  if (/^M\d{3}$/.test(id) && /^T\d{3}$/.test(thread)
      && at !== null && at <= NOW && priorityOK) {
    const due = at + H[r.priority] * 3600000;
    due_at = new Date(due).toISOString();
    sla = due <= NOW ? 'OVERDUE' : due - NOW <= 1800000 ?
          'DUE_SOON' : 'ON_TIME';
  }
  if (!/^M\d{3}$/.test(id) || !/^T\d{3}$/.test(thread)) {
    decision='REVIEW'; reason='invalid_identity';
  } else {
    const signature=JSON.stringify([thread,r.received_at,r.priority,r.text]);
    if (seen.has(id)) {
      if (seen.get(id) === signature) {
        decision='DUPLICATE'; reason='duplicate_event';
        due_at=null; sla='NOT_EVALUATED';
      } else {
        decision='REVIEW'; reason='id_conflict';
      }
    } else {
      seen.set(id,signature);
      if (at === null || at > NOW) {
        decision='REVIEW'; reason='invalid_time';
      } else if (!priorityOK) {
        decision='REVIEW'; reason='invalid_priority';
      } else if (typeof r.text !== 'string' ||
                 !r.text.trim() || r.text.length > 1000) {
        decision='REVIEW'; reason='invalid_text';
      } else if (risk.test(r.text)) {
        decision='REVIEW'; reason='risk_signal';
      }
    }
  }
  const out={id,thread,priority:priorityOK?r.priority:null,
             due_at,sla,decision,reason};
  if (decision === 'CANDIDATE') out.text=r.text;
  return {json:out};
});
