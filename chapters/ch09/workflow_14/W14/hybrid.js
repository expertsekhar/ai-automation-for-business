// Actual local rank fusion over authorized fixture chunks; no neural model or database.
const x=$input.all()[0].json;if(x.status!=='SCOPED')return [{json:x}];
const stop=new Set(['a','an','the','of','to','is','are','for','and','within','must','be','how','what','when','where','do','i','my','can','by','from','after']);
const synonyms={expenses:'expense',reimbursement:'expense',reimburse:'expense',claims:'claim',submitted:'submit',submitting:'submit',requests:'request',receipts:'receipt',deadline:'deadline'};
const raw=s=>(s.toLowerCase().match(/[a-z]+(?:-\d+)?|\d+/g)||[]).filter(t=>!stop.has(t));
const concept=ts=>ts.map(t=>synonyms[t]||t);
function counts(ts){const m=new Map();for(const t of ts)m.set(t,(m.get(t)||0)+1);return m;}
function cosine(a,b){let dot=0,aa=0,bb=0;for(const [k,v] of a){dot+=v*(b.get(k)||0);aa+=v*v;}for(const v of b.values())bb+=v*v;return aa&&bb?dot/Math.sqrt(aa*bb):0;}
const q=raw(x.request.query),qc=counts(concept(q)),uq=[...new Set(q)];
const explicit=uq.filter(t=>/^[a-z]+-\d+$/.test(t));
const chunks=x.chunks.filter(c=>!explicit.length||explicit.includes(c.doc_id.toLowerCase()));
const docs=chunks.map(c=>({c,ts:raw([c.doc_id,c.title,c.heading,c.text].join(' '))}));
const avg=docs.length?docs.reduce((s,d)=>s+d.ts.length,0)/docs.length:1;
const df=new Map(uq.map(t=>[t,docs.filter(d=>d.ts.includes(t)).length]));
const rows=docs.map(({c,ts})=>{
 const f=counts(ts),v=counts(concept(ts)),k1=1.2,b=0.75;
 let bm25=0;
 for(const t of uq){const tf=f.get(t)||0;if(!tf)continue;const n=df.get(t);
  const idf=Math.log(1+(docs.length-n+0.5)/(n+0.5));
  bm25+=idf*tf*(k1+1)/(tf+k1*(1-b+b*ts.length/avg));
 }
 const sim=cosine(qc,v);
 const coverage=qc.size?[...qc.keys()].filter(t=>v.has(t)).length/qc.size:0;
 return {...c,bm25,sim,coverage};
});
const cmp=k=>(a,b)=>b[k]-a[k]||a.chunk_id.localeCompare(b.chunk_id);
const lexical=rows.filter(c=>c.bm25>0).sort(cmp('bm25'));
const vector=rows.filter(c=>c.sim>=0.20).sort(cmp('sim'));
const lr=new Map(lexical.map((c,i)=>[c.chunk_id,i+1])),vr=new Map(vector.map((c,i)=>[c.chunk_id,i+1]));
const results=rows.filter(c=>c.coverage>=0.40&&(lr.has(c.chunk_id)||vr.has(c.chunk_id))).map(c=>({...c,
 lexical_rank:lr.get(c.chunk_id)||null,vector_rank:vr.get(c.chunk_id)||null,
 fusion:(lr.has(c.chunk_id)?1/(60+lr.get(c.chunk_id)):0)+(vr.has(c.chunk_id)?1/(60+vr.get(c.chunk_id)):0)}));
results.sort(cmp('fusion'));
const rounded=v=>+v.toFixed(6);
return [{json:{status:'RETRIEVED',request:x.request,indexed_chunks:x.chunks.length,searchable_chunks:chunks.length,
 matches:results.slice(0,x.request.top_k).map(c=>({...c,bm25:rounded(c.bm25),sim:rounded(c.sim),coverage:rounded(c.coverage),fusion:rounded(c.fusion)})),publication_permitted:false}}];
