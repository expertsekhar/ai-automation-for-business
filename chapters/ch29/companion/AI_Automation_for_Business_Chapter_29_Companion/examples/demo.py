from reliability import Gate
gate = Gate(daily_budget=3.0)
for tenant, event, cost in [("acme","lead-101",1.0),("acme","lead-101",1.0),("acme","lead-102",2.5)]:
    print(event, gate.run(tenant,event,cost))
print(gate.audit)
