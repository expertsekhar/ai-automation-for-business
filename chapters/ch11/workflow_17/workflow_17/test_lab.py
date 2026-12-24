import asyncio,tempfile,hashlib
from pathlib import Path
from pydantic import AnyUrl
from seed import seed
from client import session,result
n=0
def check(name,ok):
    global n
    assert ok,name
    n+=1;print("PASS",name)
async def run():
    with tempfile.TemporaryDirectory() as t:
        db=Path(t)/"orders.db";seed(db);h=hashlib.sha256(db.read_bytes()).hexdigest()
        async with session(db) as (s,hello):
            check("protocol 2025-11-25",hello.protocolVersion=="2025-11-25")
            check("tools discovered",{x.name for x in (await s.list_tools()).tools}=={"list_open_orders","open_order_total"})
            check("resources discovered",len((await s.list_resources()).resources)==1)
            check("resource read","face values" in (await s.read_resource(AnyUrl("guide://orders"))).contents[0].text)
            check("prompts discovered",len((await s.list_prompts()).prompts)==1)
            check("prompt retrieved","C-001" in (await s.get_prompt("order_review",{"customer_id":"C-001"})).messages[0].content.text)
            async def call(name,args):return await s.call_tool(name,args)
            a=result(await call("list_open_orders",{"customer_id":"C-001"}))
            check("two scoped open orders",[x["order_id"] for x in a["orders"]]==["O-101","O-102"])
            check("no money fields",all(set(x)=={"order_id","status","issued"} for x in a["orders"]))
            check("not truncated",a["truncated"] is False)
            a=result(await call("list_open_orders",{"customer_id":"C-001","limit":1}))
            check("bounded truncated",len(a["orders"])==1 and a["truncated"])
            a=result(await call("list_open_orders",{"customer_id":"C-002"}))
            check("known zero orders",a["orders"]==[])
            for label,args in [("foreign customer",{"customer_id":"C-999"}),("unknown customer",{"customer_id":"C-888"}),("invalid identifier",{"customer_id":"wrong"}),("injection-like input",{"customer_id":"C-001' OR 1=1 --"}),("zero limit",{"customer_id":"C-001","limit":0}),("over-limit",{"customer_id":"C-001","limit":11}),("string limit",{"customer_id":"C-001","limit":"1"}),("missing customer",{})]:
                check(label,(await call("list_open_orders",args)).isError)
            check("finance denied to sales",(await call("open_order_total",{"customer_id":"C-001"})).isError)
            check("unknown tool denied",(await call("execute_sql",{"sql":"SELECT 1"})).isError)
        async with session(db,role="FINANCE") as (s,_):
            a=result(await s.call_tool("open_order_total",{"customer_id":"C-001"}))
            check("finance total INR 20000",a["totals"]==[{"currency":"INR","amount_minor":2000000,"count":2}])
            a=result(await s.call_tool("open_order_total",{"customer_id":"C-002"}))
            check("authorized empty total",a["totals"]==[])
            check("finance foreign denied",(await s.call_tool("open_order_total",{"customer_id":"C-999"})).isError)
        async with session(db,tenant="OTHER",role="FINANCE") as (s,_):
            a=result(await s.call_tool("list_open_orders",{"customer_id":"C-001"}))
            check("same ID different tenant",[x["order_id"] for x in a["orders"]]==["O-901"])
            a=result(await s.call_tool("open_order_total",{"customer_id":"C-001"}))
            check("other total isolated",a["totals"][0]["amount_minor"]==9999900)
        check("database bytes unchanged",hashlib.sha256(db.read_bytes()).hexdigest()==h)
    print(n,"actual MCP stdio checks passed")
if __name__=="__main__":asyncio.run(run())
