const x=$input.all()[0].json;if(x.status!=='RETRIEVED')return [{json:x}];
const evidence=x.matches.map(c=>({citation:c.chunk_id,title:c.title,heading:c.heading,quote:c.text,version:c.version,score:c.score,coverage:c.coverage}));
return [{json:{status:'PREVIEW',verdict:evidence.length?'EVIDENCE_FOR_REVIEW':'INSUFFICIENT_EVIDENCE',run_id:x.request.run_id,
 as_of:x.request.as_of,query:x.request.query,indexed_chunks:x.indexed_chunks,
 answer:evidence.length?evidence.map(e=>e.quote+' ['+e.citation+']').join('\n'):'No eligible evidence matched the configured retrieval thresholds.',
 evidence,publication_permitted:false}}];
