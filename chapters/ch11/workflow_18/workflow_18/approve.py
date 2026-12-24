"""Run manually outside the MCP server, after checking preview and digest."""
import argparse,json
from operations import approve
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--db",required=True);p.add_argument("--tenant",choices=["ACME","OTHER"],required=True)
    p.add_argument("--intent",required=True);p.add_argument("--digest",required=True);p.add_argument("--decision",choices=["approve","reject"],required=True)
    a=p.parse_args()
    print(json.dumps(approve(a.db,a.tenant,"demo-manager",a.intent,a.digest,a.decision),indent=2))
