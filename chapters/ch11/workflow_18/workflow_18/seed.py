import sqlite3,sys
from pathlib import Path
def seed(path):
    p=Path(path)
    if p.exists():raise FileExistsError("Use a fresh fixture path")
    with sqlite3.connect(p) as db:
        db.executescript("""
        CREATE TABLE crm(tenant TEXT, customer_id TEXT, status TEXT, version INTEGER, PRIMARY KEY(tenant,customer_id));
        CREATE TABLE ticket(tenant TEXT, ticket_id TEXT, customer_id TEXT, status TEXT, version INTEGER, PRIMARY KEY(tenant,ticket_id));
        CREATE TABLE intent(id TEXT PRIMARY KEY,tenant TEXT,requester TEXT,payload TEXT,digest TEXT,status TEXT,approver TEXT,expires INTEGER,result TEXT);
        CREATE TABLE audit(id TEXT PRIMARY KEY,tenant TEXT,requester TEXT,approver TEXT,digest TEXT,action TEXT);
        INSERT INTO crm VALUES ('ACME','C-001','ONBOARDING',1),('ACME','C-002','ONBOARDING',1),('OTHER','C-001','ONBOARDING',1);
        INSERT INTO ticket VALUES ('ACME','T-101','C-001','OPEN',3),('ACME','T-102','C-002','OPEN',1),('OTHER','T-901','C-001','OPEN',1);
        """)
if __name__=="__main__":seed(sys.argv[1])
