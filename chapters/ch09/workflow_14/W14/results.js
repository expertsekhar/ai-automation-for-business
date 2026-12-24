const x=$input.all()[0].json;if(x.status!=='RETRIEVED')return [{json:x}];
const results=x.matches.map(c=>({citation:c.chunk_id,doc_id:c.doc_id,version:c.version,title:c.title,heading:c.heading,
 quote:c.text,effective_from:c.effective_from,effective_to:c.effective_to,lexical_rank:c.lexical_rank,vector_rank:c.vector_rank,
 bm25:c.bm25,similarity:c.sim,coverage:c.coverage,rrf:c.fusion}));
return [{json:{status:'SEARCH_PREVIEW',verdict:results.length?'RESULTS_FOR_REVIEW':'NO_MATCH',run_id:x.request.run_id,
 query:x.request.query,as_of:x.request.as_of,indexed_chunks:x.indexed_chunks,searchable_chunks:x.searchable_chunks,
 results,publication_permitted:false}}];
