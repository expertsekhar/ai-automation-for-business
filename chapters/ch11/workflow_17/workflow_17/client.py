import argparse,asyncio,json,sys
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
from contextlib import asynccontextmanager
@asynccontextmanager
async def session(db,tenant="ACME",role="SALES"):
    params=StdioServerParameters(command=sys.executable,args=[str(Path(__file__).with_name("server.py")),"--db",str(db),"--tenant",tenant,"--role",role])
    async with stdio_client(params) as (reader,writer):
        async with ClientSession(reader,writer) as s:
            hello=await s.initialize()
            yield s,hello
def result(r):
    if r.isError: return {"error":True}
    return r.structuredContent if r.structuredContent is not None else json.loads(r.content[0].text)
async def main():
    p=argparse.ArgumentParser();p.add_argument("--db",required=True);p.add_argument("--role",choices=["SALES","FINANCE"],default="SALES")
    p.add_argument("--tenant",choices=["ACME","OTHER"],default="ACME");p.add_argument("--customer",default="C-001");a=p.parse_args()
    async with session(a.db,a.tenant,a.role) as (s,hello):
        print("Negotiated",hello.protocolVersion)
        print("Tools", [x.name for x in (await s.list_tools()).tools])
        print(json.dumps(result(await s.call_tool("list_open_orders",{"customer_id":a.customer})),indent=2))
        if a.role=="FINANCE":print(json.dumps(result(await s.call_tool("open_order_total",{"customer_id":a.customer})),indent=2))
if __name__=="__main__":asyncio.run(main())
