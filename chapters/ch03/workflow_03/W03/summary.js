const rows=$input.all().map(i=>i.json);
const counts={DRAFT_REVIEW:0,REVIEW:0,DUPLICATE:0};
const providers={mock:0,template:0,none:0};
let attempts=0;
for(const r of rows) {
  counts[r.status]++;
  providers[r.provider]++;
  attempts+=r.attempts;
}
return [{json:{input_rows:rows.length,counts,providers,
  simulated_provider_attempts:attempts,
  external_requests:0,external_writes:0,rows}}];
