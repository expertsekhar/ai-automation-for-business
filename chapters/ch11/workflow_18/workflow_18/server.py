import argparse
from typing import Any
from mcp.server.fastmcp import FastMCP
from operations import preview,execute
p=argparse.ArgumentParser()
p.add_argument("--db",required=True)
p.add_argument("--tenant",choices=["ACME","OTHER"],required=True)
p.add_argument("--requester",choices=["demo-operator","demo-other"],required=True)
a=p.parse_args()
mcp=FastMCP("W18 controlled operations",log_level="WARNING")
@mcp.tool()
def prepare_onboarding(customer_id:str,ticket_id:str)->dict[str,Any]:
    """Stage an exact local CRM/ticket preview. Does not change business records."""
    return preview(a.db,a.tenant,a.requester,customer_id,ticket_id)
@mcp.tool()
def apply_onboarding(intent_id:str,expected_digest:str)->dict[str,Any]:
    """Apply only the exact previously approved synthetic intent."""
    return execute(a.db,a.tenant,a.requester,intent_id,expected_digest)
if __name__=="__main__":mcp.run(transport="stdio")
