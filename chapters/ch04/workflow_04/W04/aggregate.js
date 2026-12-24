// All-items mode: a single, completeness-certified fixture snapshot.
const input=$input.all();
const fail=(reason)=>[{json:{status:'HOLD',reason,send_permitted:false}}];
if(input.length!==1)return fail('expected_one_snapshot');
const s=input[0].json;
const iso=x=>typeof x==='string' &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x) &&
    Number.isFinite(Date.parse(x)) &&
    new Date(x).toISOString()===x;
if(!s || s.source_complete!==true)return fail('source_incomplete');
if(!iso(s.start_utc)||!iso(s.end_utc)||
    Date.parse(s.end_utc)-Date.parse(s.start_utc)!==86400000)
    return fail('invalid_window');
if(!Array.isArray(s.orders)||s.orders.length>10000)
    return fail('invalid_collection');
const begin=Date.parse(s.start_utc),end=Date.parse(s.end_utc);
const seen=new Map();
const counts={CONFIRMED:0,PENDING:0,CANCELLED:0};
const regions={EAST:{confirmed_count:0,confirmed_minor:0},
               WEST:{confirmed_count:0,confirmed_minor:0}};
let duplicates=0, outside=0, total=0;
for(const r of s.orders){
    if(!r || typeof r!=='object' ||
        typeof r.order_id!=='string'||!/^O-\d{3,8}$/.test(r.order_id)||
        !iso(r.created_at)||typeof r.status!=='string'||
        !Object.hasOwn(counts,r.status)||typeof r.region!=='string'||
        !Object.hasOwn(regions,r.region)||r.currency!=='INR'||
        !Number.isSafeInteger(r.amount_minor)||
        r.amount_minor<=0||r.amount_minor>1000000000)
        return fail('invalid_order');
    // Compare the canonical fields rather than raw key order.
    const signature=JSON.stringify([r.created_at,r.status,r.region,
                                   r.amount_minor,r.currency]);
    if(seen.has(r.order_id)){
        if(seen.get(r.order_id)!==signature)return fail('identity_conflict');
        duplicates++;continue;
    }
    seen.set(r.order_id,signature);
    const t=Date.parse(r.created_at);
    if(t<begin||t>=end){outside++;continue;}
    counts[r.status]++;
    if(r.status==='CONFIRMED'){
        total+=r.amount_minor;
        regions[r.region].confirmed_count++;
        regions[r.region].confirmed_minor+=r.amount_minor;
    }
}
return [{json:{
    status:'READY_FOR_REVIEW',report_key:'daily-orders:v1:'+s.start_utc+':'+s.end_utc,
    start_utc:s.start_utc,end_utc:s.end_utc,currency:'INR',
    input_rows:s.orders.length,duplicates,outside_window:outside,
    in_window:counts.CONFIRMED+counts.PENDING+counts.CANCELLED,
    counts,confirmed_minor:total,regions,send_permitted:false
}}];
