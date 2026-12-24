// TRAINING_DATA is injected by build_workflow.py.
// Multinomial Naive Bayes, Laplace smoothing (alpha=1).
// The model's relative scores are NOT calibrated confidence.
const labels = ['SALES','FINANCE','SERVICE','PROCUREMENT'];
const vocab = new Set();
const counts = Object.fromEntries(labels.map(k=>[k,new Map()]));
const totals = Object.fromEntries(labels.map(k=>[k,0]));
const docs = Object.fromEntries(labels.map(k=>[k,0]));
const tokenize = s => s.toLowerCase().match(/[a-z]+/g) || [];
for (const row of TRAINING_DATA) {
  if (!labels.includes(row.label)) throw Error('Unknown training label');
  docs[row.label]++;
  for (const t of tokenize(row.text)) {
    vocab.add(t); totals[row.label]++;
    counts[row.label].set(t,(counts[row.label].get(t)||0)+1);
  }
}
function propose(text) {
  const tokens = tokenize(text).filter(t=>vocab.has(t));
  const distinct = new Set(tokens).size;
  if (distinct < 2) return {route:'REVIEW',reason:'insufficient_evidence',score:null};
  // Repetition is bounded by the teaching input length limit, not a security control.
  const logScores=labels.map(label=>{
    let score=Math.log(docs[label]/TRAINING_DATA.length);
    for (const t of tokens) {
      score+=Math.log(((counts[label].get(t)||0)+1)/(totals[label]+vocab.size));
    }
    return {label,log:score};
  });
  const max=Math.max(...logScores.map(s=>s.log));
  const weights=logScores.map(s=>({...s,w:Math.exp(s.log-max)}));
  const denom=weights.reduce((s,v)=>s+v.w,0);
  const ordered=weights.map(o=>({label:o.label,score:o.w/denom}))
    .sort((a,b)=>b.score-a.score);
  const first=ordered[0], second=ordered[1];
  const score=Number(first.score.toFixed(3));
  if (first.score < 0.78 || first.score-second.score < 0.40)
    return {route:'REVIEW',reason:'weak_or_close_score',score};
  return {route:first.label,reason:'model_proposal',score};
}
return $input.all().map(({json:r})=>{
  let result = r.decision==='CANDIDATE' ? propose(r.text) :
               {route:r.decision,reason:r.reason,score:null};
  // Only sanitized metadata and a proposed queue leave this node.
  return {json:{id:r.id,thread:r.thread,priority:r.priority,
                due_at:r.due_at,sla:r.sla,...result}};
});
