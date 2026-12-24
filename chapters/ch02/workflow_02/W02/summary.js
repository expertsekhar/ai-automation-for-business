const decisions=$input.all().map(i=>i.json);
const queues={SALES:0,FINANCE:0,SERVICE:0,PROCUREMENT:0,REVIEW:0,DUPLICATE:0};
const sla={OVERDUE:0,DUE_SOON:0,ON_TIME:0,NOT_EVALUATED:0};
let proposals=0;
for (const d of decisions) {
  queues[d.route]++;
  sla[d.sla]++;
  if (!['REVIEW','DUPLICATE'].includes(d.route)) proposals++;
}
return [{json:{total:decisions.length,proposals,queues,sla,decisions}}];
