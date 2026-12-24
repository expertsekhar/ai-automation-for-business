import argparse,asyncio,json,sys
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
from contextlib import asynccontextmanager
@asynccontextmanager
async def session(db,tenant="ACME",requester="demo-operator"):
    params=StdioServerParameters(command=sys.executable,args=[str(Path(__file__).with_name("server.py")),"--db",str(db),"--tenant",tenant,"--requester",requester])
    async with stdio_client(params) as (reader,writer):
        async with ClientSession(reader,writer) as s:
            hello=await s.initialize()
            yield s,hello
def result(r):
    if r.isError:return {"error":True,"message":r.content[0].text}
    return r.structuredContent if r.structuredContent is not None else json.loads(r.content[0].text)
async def main():
    p=argparse.ArgumentParser();p.add_argument("--db",required=True);p.add_argument("--tenant",choices=["ACME","OTHER"],default="ACME")
    sub=p.add_subparsers(dest="action",required=True)
    q=sub.add_parser("prepare");q.add_argument("--customer",default="C-001");q.add_argument("--ticket",default="T-101")
    q=sub.add_parser("apply");q.add_argument("--intent",required=True);q.add_argument("--digest",required=True)
    a=p.parse_args()
    async with session(a.db,a.tenant) as (s,_):
        r=await s.call_tool("prepare_onboarding",{"customer_id":a.customer,"ticket_id":a.ticket}) if a.action=="prepare" else await s.call_tool("apply_onboarding",{"intent_id":a.intent,"expected_digest":a.digest})
        print(json.dumps(result(r),indent=2))
        code=1 if r.isError else 0
    return code
if __name__=="__main__":sys.exit(asyncio.run(main()))
