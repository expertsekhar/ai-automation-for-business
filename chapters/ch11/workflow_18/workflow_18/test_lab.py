import asyncio,tempfile,sqlite3,subprocess,sys,json,time
from pathlib import Path
from seed import seed
from client import session,result
from operations import approve
n=0
def check(name,ok):
    global n
    assert ok,name
    n+=1;print("PASS",name)
def records(db):
    with sqlite3.connect(db) as c:return (c.execute("SELECT status,version FROM crm WHERE tenant='ACME' AND customer_id='C-001'").fetchone(),c.execute("SELECT status,version FROM ticket WHERE tenant='ACME' AND ticket_id='T-101'").fetchone(),c.execute("SELECT COUNT(*) FROM audit").fetchone()[0])
def sql(db,stmt,args=()):
    with sqlite3.connect(db) as c:c.execute(stmt,args)
def local_decide(db,preview,decision="approve"):
    return json.loads(subprocess.check_output([sys.executable,str(Path(__file__).with_name("approve.py")),"--db",str(db),"--tenant","ACME","--intent",preview["preview"]["intent_id"],"--digest",preview["digest"],"--decision",decision],text=True))
def args(p):return {"intent_id":p["preview"]["intent_id"],"expected_digest":p["digest"]}
async def run():
    with tempfile.TemporaryDirectory() as t:
        base=Path(t)
        db=base/"base.db";seed(db)
        async with session(db) as (s,h):
            check("protocol negotiated",h.protocolVersion=="2025-11-25")
            check("no approval tool exposed",{x.name for x in (await s.list_tools()).tools}=={"prepare_onboarding","apply_onboarding"})
            async def prepare(c="C-001",ticket="T-101"):return await s.call_tool("prepare_onboarding",{"customer_id":c,"ticket_id":ticket})
            async def apply(p):return await s.call_tool("apply_onboarding",args(p))
            old=records(db);p=result(await prepare())
            check("preview pending",p["status"]=="PENDING_APPROVAL")
            check("preview leaves business state unchanged",records(db)==old)
            check("stage binds version and scope",p["preview"]["crm_version"]==1 and p["preview"]["ticket_version"]==3 and p["preview"]["tenant"]=="ACME")
            check("unapproved apply blocked",(await apply(p)).isError and records(db)==old)
            check("invalid association blocked",(await prepare(ticket="T-102")).isError)
            check("foreign ticket blocked",(await prepare(ticket="T-901")).isError)
            check("malformed ID blocked",(await prepare(c="XYZ")).isError)
            check("unknown tool approval blocked",(await s.call_tool("approve",args(p))).isError)
            try:approve(db,"ACME","demo-operator",args(p)["intent_id"],p["digest"],"approve")
            except ValueError:check("unauthorized approver rejected",True)
            else:raise AssertionError("unauthorized approver")
            try:approve(db,"ACME","demo-manager",args(p)["intent_id"],"wrong","approve")
            except ValueError:check("wrong digest approval rejected",True)
            else:raise AssertionError("wrong digest")
            check("local approver CLI",local_decide(db,p)["status"]=="APPROVED")
            check("wrong apply digest rejected",(await s.call_tool("apply_onboarding",{**args(p),"expected_digest":"wrong"})).isError)
            async with session(db,requester="demo-other") as (other,_):
                check("other requester rejected",(await other.call_tool("apply_onboarding",args(p))).isError)
            async with session(db,tenant="OTHER") as (other,_):
                check("other tenant rejected",(await other.call_tool("apply_onboarding",args(p))).isError)
            first=result(await apply(p))
            check("approved operation applied",first["status"]=="APPLIED")
            check("both apps and audit committed",records(db)==(("ACTIVE",2),("CLOSED",4),1))
            check("idempotent replay",result(await apply(p))==first and records(db)==(("ACTIVE",2),("CLOSED",4),1))
            check("already active cannot restage",(await prepare()).isError)
        for name in ("rejected","expired","stale","tampered","rollback","duplicate"):
            db=base/(name+".db");seed(db)
            async with session(db) as (s,_):
                async def prep():return result(await s.call_tool("prepare_onboarding",{"customer_id":"C-001","ticket_id":"T-101"}))
                p=await prep();old=records(db)
                if name=="rejected":local_decide(db,p,"reject")
                else:local_decide(db,p)
                if name=="expired":sql(db,"UPDATE intent SET expires=?",(int(time.time())-1,))
                if name=="stale":sql(db,"UPDATE crm SET version=2 WHERE tenant='ACME' AND customer_id='C-001'");old=records(db)
                if name=="tampered":sql(db,"UPDATE intent SET payload=replace(payload,'ACTIVE','OTHER')")
                if name=="rollback":sql(db,"CREATE TRIGGER fail_ticket BEFORE UPDATE ON ticket BEGIN SELECT RAISE(ABORT,'synthetic failure'); END")
                if name=="duplicate":
                    p2=await prep();local_decide(db,p2)
                    check("first of two approved previews applies",not (await s.call_tool("apply_onboarding",args(p))).isError)
                    p=p2;old=records(db)
                r=await s.call_tool("apply_onboarding",args(p))
                check(name+" apply denied",r.isError)
                check(name+" no unintended writes",records(db)==old)
        db=base/"base.db"
        with sqlite3.connect(db) as c:
            check("other tenant intact",c.execute("SELECT status,version FROM crm WHERE tenant='OTHER'").fetchone()==("ONBOARDING",1))
    print(n,"actual MCP stdio checks passed")
if __name__=="__main__":asyncio.run(run())
