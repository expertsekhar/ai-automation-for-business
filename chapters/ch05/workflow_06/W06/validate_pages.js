const items=$input.all();
const hold=reason=>[{json:{status:'HOLD',reason,writes:0}}];
if(items.length!==1)return hold('expected_one_snapshot');
const x=items[0].json;
if(!x||x.source_complete!==true||x.target_complete!==true)
  return hold('incomplete_source_or_target');
if(!Array.isArray(x.pages)||x.pages.length<1||x.pages.length>20||
   !Array.isArray(x.target)||x.target.length>2000)
  return hold('invalid_collection');
const validCursor=v=>v===null||(typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v));
const cursors=new Map();
for(const p of x.pages){
  if(!p||!validCursor(p.cursor)||!validCursor(p.next_cursor)||
     typeof p.snapshot_id!=='string'||!/^SNAP-[0-9]{3,8}$/.test(p.snapshot_id)||
     !Array.isArray(p.records)||p.records.length>100)
    return hold('invalid_page');
  if(cursors.has(p.cursor))return hold('duplicate_cursor');
  cursors.set(p.cursor,p);
}
const visited=new Set(),source=[];
let cursor=null,snapshot=null;
do {
  if(visited.has(cursor))return hold('cursor_cycle');
  const p=cursors.get(cursor);
  if(!p)return hold('missing_page');
  if(snapshot===null)snapshot=p.snapshot_id;
  if(p.snapshot_id!==snapshot)return hold('mixed_snapshot');
  visited.add(cursor);source.push(...p.records);
  cursor=p.next_cursor;
} while(cursor!==null);
if(visited.size!==x.pages.length)return hold('unreferenced_page');
return [{json:{status:'VALIDATED',source,target:x.target,page_count:visited.size}}];
