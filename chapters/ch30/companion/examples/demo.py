from command_centre import CommandCentre
cc = CommandCentre()
print(cc.submit("meridian", "support_route", "case-001", {"queue": "IT"}))
print(cc.submit("meridian", "invoice_review", "inv-002", {"amount": 45000}))
print(cc.approve("meridian", "inv-002", "finance_manager"))
print(cc.audit("meridian", "inv-002"))
