if(s.status!=="PENDING")return emit();
const t=s.trusted,a=t.session,r=s.request,today=t.as_of.slice(0,10);
if(!Array.isArray(s.catalog)||s.catalog.length>100)return stop("catalog_invalid");
const scoped=s.catalog.filter(c=>obj(c)&&c.tenant===t.tenant&&c.region===a.region&&Array.isArray(c.audience)&&c.audience.includes(a.role)&&c.status==="PUBLISHED");
if(scoped.some(c=>!id(c.id)||!id(c.topic)||typeof c.title!=="string"||!c.title.trim()||c.title.length>100||!int(c.version)||!int(c.minutes)||c.minutes>600||!date(c.effective)||!date(c.retire)||c.effective>=c.retire||!Array.isArray(c.prerequisites)||c.prerequisites.length>10||c.prerequisites.some(x=>!id(x))||new Set(c.prerequisites).size!==c.prerequisites.length))return stop("catalog_invalid");
const live=scoped.filter(c=>c.effective<=today&&today<c.retire);
if(new Set(live.map(c=>c.id)).size!==live.length)return stop("duplicate_current_course");
const byId=new Map(live.map(c=>[c.id,c]));
const done=new Set(s.learning_record.completed.filter(q=>byId.get(q.course_id)?.version===q.course_version).map(q=>q.course_id));
let selected=[], planned=new Set(), satisfied=[],deferred=[],minutes=0;
for(const goal of r.goals){
 const matches=live.filter(c=>c.topic===goal);
 if(matches.length!==1){deferred.push({goal,reason:matches.length?"AMBIGUOUS_COURSE":"NO_CURRENT_COURSE"});continue;}
 const root=matches[0];
 if(done.has(root.id)){satisfied.push({goal,course_id:root.id,source:"VERIFIED_COMPLETION"});continue;}
 if(planned.has(root.id)){satisfied.push({goal,course_id:root.id,source:"ALREADY_IN_PLAN"});continue;}
 const branch=[],visiting=new Set(),seen=new Set();let problem=null;
 function visit(cid){
  if(problem||done.has(cid)||planned.has(cid)||seen.has(cid))return;
  if(visiting.has(cid)){problem="DEPENDENCY_CYCLE";return;}
  const c=byId.get(cid);
  if(!c){problem="PREREQUISITE_UNAVAILABLE";return;}
  visiting.add(cid);
  for(const x of c.prerequisites)visit(x);
  visiting.delete(cid);
  if(!problem){seen.add(cid);branch.push(c);}
 }
 visit(root.id);
 if(problem){deferred.push({goal,reason:problem});continue;}
 const cost=branch.reduce((n,c)=>n+c.minutes,0);
 if(minutes+cost>r.budget_minutes){deferred.push({goal,reason:"TIME_BUDGET",required_additional_minutes:cost});continue;}
 for(const c of branch){selected.push({course_id:c.id,course_version:c.version,title:c.title,topic:c.topic,minutes:c.minutes,prerequisites:[...c.prerequisites],source:"CURRENT_APPROVED_CATALOG"});planned.add(c.id);}
 minutes+=cost;satisfied.push({goal,course_id:root.id,source:"PLANNED"});
}
s.plan={plan_id:r.plan_id,courses:selected,planned_minutes:minutes,budget_minutes:r.budget_minutes,remaining_minutes:r.budget_minutes-minutes,goal_status:satisfied,deferred,preference_version:s.preference.version,learning_record_version:s.learning_record.version};
s.model_input={instruction:"Return only course_ids in the supplied validated sequence; no assessments or decisions.",course_options:selected.map(c=>({course_id:c.course_id,title:c.title,minutes:c.minutes,prerequisites:c.prerequisites}))};
return emit();
