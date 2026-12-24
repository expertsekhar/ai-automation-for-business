// Local sparse concept-count vectors, not trained embeddings.
const x=$input.all()[0].json;if(x.status!=='SCOPED')return [{json:x}];
const stop=new Set(['a','an','the','of','to','is','are','for','and','within','must','be','how','what','when','where','do','i','my','can','by','from','after']);
const synonyms={expenses:'expense',reimbursement:'expense',reimburse:'expense',claims:'claim',submitted:'submit',submitting:'submit',requests:'request',passwords:'password',receipts:'receipt',deadline:'deadline'};
const tokens=s=>(s.toLowerCase().match(/[a-z]+(?:-\d+)?|\d+/g)||[]).filter(t=>!stop.has(t)).map(t=>synonyms[t]||t);
function counts(ts){const m=new Map();for(const t of ts)m.set(t,(m.get(t)||0)+1);return m;}
function cosine(a,b){let dot=0,aa=0,bb=0;for(const [k,v] of a){dot+=v*(b.get(k)||0);aa+=v*v;}for(const v of b.values())bb+=v*v;return aa&&bb?dot/Math.sqrt(aa*bb):0;}
const q=tokens(x.request.query),qv=counts(q);
const rows=x.chunks.map(c=>{
 const v=counts(tokens([c.doc_id,c.title,c.heading,c.text].join(' ')));
 return {...c,score:cosine(qv,v),coverage:qv.size?[...qv.keys()].filter(t=>v.has(t)).length/qv.size:0};
}).filter(c=>c.score>=0.20&&c.coverage>=0.60);
rows.sort((a,b)=>b.score-a.score||a.chunk_id.localeCompare(b.chunk_id));
return [{json:{status:'RETRIEVED',request:x.request,indexed_chunks:x.chunks.length,
 matches:rows.slice(0,x.request.top_k).map(c=>({...c,score:+c.score.toFixed(6),coverage:+c.coverage.toFixed(6)})),
 publication_permitted:false}}];
