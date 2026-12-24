// Validate input and quarantine any conflicting event identity in this batch.
const rows = $input.all().map(i => i.json);
const groups = new Map();
const valid = r => r && typeof r === 'object' &&
  typeof r.event_id === 'string' && /^E[0-9]{3}$/.test(r.event_id) &&
  typeof r.text === 'string' && r.text.trim().length > 0 &&
  r.text.length <= 1000;
for (const r of rows) {
  // Even an invalid text on a valid ID must block a conflicting event.
  if (!r || typeof r.event_id !== 'string' ||
      !/^E[0-9]{3}$/.test(r.event_id)) continue;
  if (!groups.has(r.event_id)) groups.set(r.event_id, []);
  groups.get(r.event_id).push(r);
}
const seen = new Set();
return rows.map((r, index) => {
  const id = r && typeof r.event_id === 'string' &&
    /^E[0-9]{3}$/.test(r.event_id) ? r.event_id : null;
  const base = {row: index+1, event_id:id};
  const group = groups.get(id) || [];
  if (group.length > 1 && (group.some(g=>!valid(g)) ||
      new Set(group.map(g=>g.text)).size > 1))
    return {json:{...base, state:'REVIEW', reason:'identity_conflict'}};
  if (!valid(r))
    return {json:{...base, state:'REVIEW', reason:'invalid_input'}};
  if (seen.has(id))
    return {json:{...base, state:'DUPLICATE', reason:'batch_replay'}};
  seen.add(id);
  return {json:{...base, state:'READY', text:r.text}};
});
