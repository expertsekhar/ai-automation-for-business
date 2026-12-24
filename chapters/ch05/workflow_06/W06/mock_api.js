// Read-only loopback server; no real CRM, credentials, or external traffic.
const http=require('node:http'),fs=require('node:fs');
const fixture=JSON.parse(fs.readFileSync(__dirname+'/fixture.json'));
function startMock(port=0){
 let throttled=false,requests=0;
 const server=http.createServer((req,res)=>{
   requests++;
   const u=new URL(req.url,'http://127.0.0.1');
   const send=(code,body,headers={})=>{res.writeHead(code,{'Content-Type':'application/json',...headers});res.end(JSON.stringify(body));};
   if(req.method!=='GET')return send(405,{error:'read_only'},{Allow:'GET'});
   if(u.pathname==='/contacts'){
     const cursor=u.searchParams.has('cursor')?u.searchParams.get('cursor'):null;
     if(!throttled){throttled=true;return send(429,{error:'mock_throttle'},{'Retry-After':'0'});}
     const page=fixture.pages.find(p=>p.cursor===cursor);
     return page?send(200,page):send(404,{error:'unknown_cursor'});
   }
   if(u.pathname==='/target')return send(200,{complete:fixture.target_complete,records:fixture.target});
   return send(404,{error:'not_found'});
 });
 return new Promise((resolve,reject)=>{
  server.once('error',reject);
  server.listen(port,'127.0.0.1',()=>resolve({server,base:'http://127.0.0.1:'+server.address().port,requests:()=>requests}));
 });
}
if(require.main===module){
 startMock(Number(process.env.MOCK_PORT||8787)).then(({base})=>console.log('Read-only mock listening on '+base)).catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={startMock};
