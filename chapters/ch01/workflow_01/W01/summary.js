// Report classifications, not actions. Do not emit message bodies.
const decisions = $input.all().map(item => item.json);
const counts = {ROUTE: 0, REVIEW: 0, DUPLICATE: 0};
for (const d of decisions) {
  if (d.route === 'REVIEW') counts.REVIEW++;
  else if (d.route === 'DUPLICATE') counts.DUPLICATE++;
  else counts.ROUTE++;
}
return [{json: {total: decisions.length, counts, decisions}}];
