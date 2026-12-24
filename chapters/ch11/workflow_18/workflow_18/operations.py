"""Synthetic two-table operation. No real CRM or ticketing APIs."""
import sqlite3,time,uuid,json,hashlib,re
from contextlib import contextmanager
from pathlib import Path
def canonical(obj):
    return json.dumps(obj,sort_keys=True,separators=(",",":"),ensure_ascii=True)
def digest(obj):
    return hashlib.sha256(canonical(obj).encode()).hexdigest()
@contextmanager
def tx(path):
    db=sqlite3.connect(Path(path).resolve(strict=True).as_uri()+"?mode=rw",uri=True)
    db.row_factory=sqlite3.Row
    try:
        db.execute("BEGIN IMMEDIATE")
        yield db
        db.commit()
    except BaseException:
        db.rollback()
        raise
    finally:db.close()
def lookup(db,tenant,customer,ticket):
    if not re.fullmatch(r"C-[0-9]{3}",customer) or not re.fullmatch(r"T-[0-9]{3}",ticket):raise ValueError("invalid identifier")
    c=db.execute("SELECT status,version FROM crm WHERE tenant=? AND customer_id=?",(tenant,customer)).fetchone()
    t=db.execute("SELECT customer_id,status,version FROM ticket WHERE tenant=? AND ticket_id=?",(tenant,ticket)).fetchone()
    if not c or not t or t["customer_id"]!=customer:raise ValueError("record unavailable or unrelated")
    return c,t
def preview(path,tenant,requester,customer,ticket):
    with tx(path) as db:
        c,t=lookup(db,tenant,customer,ticket)
        if c["status"]!="ONBOARDING" or t["status"]!="OPEN":raise ValueError("state not eligible")
        i=str(uuid.uuid4())
        payload={"intent_id":i,"tenant":tenant,"requester":requester,"action":"COMPLETE_ONBOARDING",
                 "customer_id":customer,"ticket_id":ticket,
                 "crm_from":"ONBOARDING","crm_to":"ACTIVE","crm_version":c["version"],
                 "ticket_from":"OPEN","ticket_to":"CLOSED","ticket_version":t["version"]}
        h=digest(payload)
        db.execute("INSERT INTO intent(id,tenant,requester,payload,digest,status) VALUES(?,?,?,?,?,'PENDING')",(i,tenant,requester,canonical(payload),h))
        return {"status":"PENDING_APPROVAL","digest":h,"preview":payload}
def verified_intent(db,i,tenant):
    row=db.execute("SELECT * FROM intent WHERE id=? AND tenant=?",(i,tenant)).fetchone()
    if not row:raise ValueError("intent unavailable")
    data=json.loads(row["payload"])
    if digest(data)!=row["digest"] or data["tenant"]!=tenant or data["intent_id"]!=i or data["requester"]!=row["requester"]:
        raise ValueError("intent integrity failed")
    if (data["action"],data["crm_from"],data["crm_to"],data["ticket_from"],data["ticket_to"])!=("COMPLETE_ONBOARDING","ONBOARDING","ACTIVE","OPEN","CLOSED"):
        raise ValueError("intent action invalid")
    return row,data
def approve(path,tenant,approver,i,expected_digest,decision):
    # Trusted LOCAL operator CLI only. Not an MCP tool; not real authentication.
    if approver!="demo-manager":raise ValueError("approval role required")
    if decision not in ("approve","reject"):raise ValueError("invalid decision")
    with tx(path) as db:
        row,data=verified_intent(db,i,tenant)
        if row["requester"]==approver:raise ValueError("self approval denied")
        if row["status"]!="PENDING" or row["digest"]!=expected_digest:raise ValueError("approval does not match pending intent")
        status="APPROVED" if decision=="approve" else "REJECTED"
        expires=int(time.time())+600 if status=="APPROVED" else None
        db.execute("UPDATE intent SET status=?,approver=?,expires=? WHERE id=?",(status,approver,expires,i))
        return {"intent_id":i,"status":status,"digest":expected_digest}
def execute(path,tenant,requester,i,expected_digest):
    with tx(path) as db:
        row,data=verified_intent(db,i,tenant)
        if row["requester"]!=requester or row["digest"]!=expected_digest:raise ValueError("intent scope or digest mismatch")
        if row["status"]=="APPLIED":return json.loads(row["result"])
        if row["status"]!="APPROVED" or row["approver"]!="demo-manager" or row["approver"]==requester:raise ValueError("approval required")
        if row["expires"] is None or int(time.time())>=row["expires"]:raise ValueError("approval expired")
        c,t=lookup(db,tenant,data["customer_id"],data["ticket_id"])
        if (c["status"],c["version"],t["status"],t["version"])!=(data["crm_from"],data["crm_version"],data["ticket_from"],data["ticket_version"]):
            raise ValueError("state changed; prepare fresh intent")
        a=db.execute("UPDATE crm SET status=?,version=version+1 WHERE tenant=? AND customer_id=? AND version=? AND status=?",(data["crm_to"],tenant,data["customer_id"],data["crm_version"],data["crm_from"]))
        b=db.execute("UPDATE ticket SET status=?,version=version+1 WHERE tenant=? AND ticket_id=? AND version=? AND status=?",(data["ticket_to"],tenant,data["ticket_id"],data["ticket_version"],data["ticket_from"]))
        if a.rowcount!=1 or b.rowcount!=1:raise ValueError("concurrency conflict")
        out={"intent_id":i,"status":"APPLIED","crm_status":"ACTIVE","ticket_status":"CLOSED","digest":expected_digest,"synthetic":True}
        db.execute("INSERT INTO audit VALUES(?,?,?,?,?,?)",(i,tenant,requester,row["approver"],expected_digest,"COMPLETE_ONBOARDING"))
        db.execute("UPDATE intent SET status='APPLIED', result=? WHERE id=?",(canonical(out),i))
        return out
