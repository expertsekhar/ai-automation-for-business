import os,sys
sys.path.insert(0,os.path.dirname(os.path.dirname(__file__)))
from automation_platform import Platform
p=Platform()
for n in range(1,11):
    job=p.submit('acme','saas_onboarding',{'request_number':n,'application':'demo-saas'})
    assert p.process('acme',job)=='approval_required'
    assert p.process('acme',job,approved=True)=='completed'
print('Ten review-only onboarding requests completed.')
print('Pending outbox events:',len(p.pending_events('acme')))
