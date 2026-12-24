"""Offline weighted sales pipeline illustration; not a calibrated forecast."""
from datetime import date
from decimal import Decimal
WEIGHTS={"DISCOVERY":Decimal("0.25"),"DEMO":Decimal("0.50"),
         "PROPOSAL":Decimal("0.75"),"NEGOTIATION":Decimal("0.90"),
         "QUALIFIED":Decimal("0.10")}
ROWS=[("A","DISCOVERY",20000,"2027-02-10"),
      ("B","DEMO",40000,"2027-02-15"),
      ("C","PROPOSAL",60000,"2027-03-01"),
      ("D","NEGOTIATION",30000,"2027-03-15"),
      ("E","QUALIFIED",15000,"2027-01-31")]
def forecast(rows,start,end):
    seen=set();total=Decimal(0);weighted=Decimal(0);eligible=0
    for key,stage,amount,close in rows:
        if key in seen: raise ValueError("duplicate opportunity")
        seen.add(key)
        if stage not in WEIGHTS or not isinstance(amount,int) or isinstance(amount,bool) or amount<0:
            raise ValueError("invalid open opportunity")
        d=date.fromisoformat(close)
        if start<=d<end:
            eligible+=1;total+=amount;weighted+=Decimal(amount)*WEIGHTS[stage]
    return eligible,total,weighted
if __name__=="__main__":
    start,end=date(2027,1,1),date(2027,4,1)
    result=forecast(ROWS,start,end)
    assert result==(5,Decimal(165000),Decimal(98500))
    assert forecast(ROWS+[("F","DEMO",99999,"2027-04-01")],start,end)==result
    try: forecast(ROWS+[ROWS[0]],start,end)
    except ValueError: pass
    else: raise AssertionError("duplicate accepted")
    print(f"Open deals: {result[0]}; pipeline USD {result[1]}; weighted USD {result[2]}")
    print("3 offline assertions passed. Illustrative weights only.")
