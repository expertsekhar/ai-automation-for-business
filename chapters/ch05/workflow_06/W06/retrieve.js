// Fixed-origin teaching client (Node 18+); never follows arbitrary URLs.
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function readJson(base,path){
 const root=new URL(base);
 if(root.protocol!=='http:'||root.hostname!=='127.0.0.1'||root.username||root.password)
   throw new Error('local_mock_only');
 const dest=new URL(path,root);
 if(dest.origin!==root.origin||!['/contacts','/target'].includes(dest.pathname))
   throw new Error('unapproved_endpoint');
 for(let attempt=1;attempt<=3;attempt++){
   const r=await fetch(dest,{redirect:'error',signal:AbortSignal.timeout(2000)});
   if(r.status===429&&attempt<3){
     const raw=r.headers.get('retry-after');
     // The mock uses seconds. Do not silently clip a provider's larger delay.
     if(raw===null||!/^\d+$/.test(raw)||Number(raw)>2)throw new Error('defer_retry');
     await r.arrayBuffer();
     await delay(Number(raw)*1000);continue;
   }
   if(!r.ok)throw new Error('http_'+r.status);
   if(!r.headers.get('content-type')?.includes('application/json'))throw new Error('unexpected_content_type');
   return r.json();
 }
 throw new Error('attempts_exhausted');
}
async function retrieve(base){
 const pages=[],seen=new Set();
 let cursor=null,snapshot=null;
 do{
   if(seen.has(cursor)||pages.length>=20)throw new Error('cursor_or_page_limit');
   seen.add(cursor);
   const page=await readJson(base,'/contacts'+(cursor===null?'':'?cursor='+encodeURIComponent(cursor)));
   if(page.cursor!==cursor||!Array.isArray(page.records)||page.records.length>100||
      typeof page.snapshot_id!=='string'||
      (page.next_cursor!==null&&(typeof page.next_cursor!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(page.next_cursor))))
      throw new Error('invalid_page');
   if(snapshot===null)snapshot=page.snapshot_id;
   if(snapshot!==page.snapshot_id)throw new Error('mixed_snapshot');
   pages.push(page);cursor=page.next_cursor;
 }while(cursor!==null);
 const target=await readJson(base,'/target');
 return {source_complete:true,target_complete:target.complete,pages,target:target.records};
}
if(require.main===module){
 retrieve(process.argv[2]||'http://127.0.0.1:8787').then(v=>console.log(JSON.stringify(v,null,2))).catch(e=>{console.error(e.message);process.exitCode=1;});
}
module.exports={retrieve,readJson};
