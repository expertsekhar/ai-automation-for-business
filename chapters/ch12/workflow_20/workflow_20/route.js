if(s.status!=="RUNNING")return done();
const l=s.lead;
const eligible=s.state.owners.filter(o=>o.tenant===l.tenant&&o.active&&o.region===l.region&&o.segments.includes(l.size)&&o.load<o.capacity)
 .sort((a,b)=>a.load-b.load||a.id.localeCompare(b.id));
if(!eligible.length){stop("no_eligible_capacity");return done();}
s.selected_owner=eligible[0].id;
return done();
