import sqlite3,sys
from pathlib import Path
def seed(path):
    p=Path(path)
    if p.exists(): raise FileExistsError("Use a new fixture path")
    with sqlite3.connect(p) as db:
        db.executescript("""
        CREATE TABLE customer(tenant TEXT, customer_id TEXT, PRIMARY KEY(tenant,customer_id));
        CREATE TABLE orders(tenant TEXT, customer_id TEXT, order_id TEXT, status TEXT,
          amount_minor INTEGER, currency TEXT, issued TEXT, PRIMARY KEY(tenant,order_id));
        INSERT INTO customer VALUES ('ACME','C-001'),('ACME','C-002'),('OTHER','C-001'),('OTHER','C-999');
        INSERT INTO orders VALUES
          ('ACME','C-001','O-101','OPEN',1250000,'INR','2027-01-04'),
          ('ACME','C-001','O-102','OPEN',750000,'INR','2027-01-08'),
          ('ACME','C-001','O-103','CLOSED',500000,'INR','2027-01-02'),
          ('OTHER','C-001','O-901','OPEN',9999900,'INR','2027-01-05'),
          ('OTHER','C-999','O-902','OPEN',8888800,'INR','2027-01-05');
        """)
if __name__=="__main__": seed(sys.argv[1])
