"""Local stdio server. Launch arguments are trusted teaching configuration."""
import argparse,sqlite3,re
from pathlib import Path
from contextlib import closing
from mcp.server.fastmcp import FastMCP
from pydantic import Field
from typing import Annotated,Any
p=argparse.ArgumentParser()
p.add_argument("--db",required=True)
p.add_argument("--tenant",choices=["ACME","OTHER"],required=True)
p.add_argument("--role",choices=["SALES","FINANCE"],required=True)
a=p.parse_args()
DB=Path(a.db).resolve(strict=True)
mcp=FastMCP("W17 database assistant",log_level="WARNING")
def connect():
    db=sqlite3.connect(DB.as_uri()+"?mode=ro",uri=True)
    db.row_factory=sqlite3.Row
    return db
def customer(db,cid):
    if not re.fullmatch(r"C-[0-9]{3}",cid): raise ValueError("invalid customer identifier")
    if not db.execute("SELECT 1 FROM customer WHERE tenant=? AND customer_id=?",(a.tenant,cid)).fetchone():
        raise ValueError("customer unavailable")
@mcp.tool()
def list_open_orders(customer_id:str,limit:Annotated[int,Field(strict=True,ge=1,le=10)]=5)->dict[str,Any]:
    """Return approved non-financial fields for open orders in launch scope."""
    with closing(connect()) as db:
        customer(db,customer_id)
        rows=db.execute("""SELECT order_id,status,issued FROM orders
          WHERE tenant=? AND customer_id=? AND status='OPEN'
          ORDER BY issued,order_id LIMIT ?""",(a.tenant,customer_id,limit+1)).fetchall()
        return {"customer_id":customer_id,"orders":[dict(r) for r in rows[:limit]],"truncated":len(rows)>limit}
@mcp.tool()
def open_order_total(customer_id:str)->dict[str,Any]:
    """Finance-only open-order face-value totals by currency, not receivables."""
    if a.role!="FINANCE": raise ValueError("finance role required")
    with closing(connect()) as db:
        customer(db,customer_id)
        rows=db.execute("""SELECT currency,SUM(amount_minor) AS amount_minor,COUNT(*) AS count
          FROM orders WHERE tenant=? AND customer_id=? AND status='OPEN'
          GROUP BY currency ORDER BY currency""",(a.tenant,customer_id)).fetchall()
        return {"customer_id":customer_id,"totals":[dict(r) for r in rows]}
@mcp.resource("guide://orders")
def guide()->str:
    return "Synthetic open-order guide. Amounts are face values, not receivables. No arbitrary SQL or writes."
@mcp.prompt()
def order_review(customer_id:str)->str:
    return f"Review scoped open orders for {customer_id}. Cite order IDs; do not infer missing records or request writes."
if __name__=="__main__": mcp.run(transport="stdio")
