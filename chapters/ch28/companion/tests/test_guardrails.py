import unittest
from guardrails import Request, evaluate, audit_record

class PolicyTests(unittest.TestCase):
    def request(self, **overrides):
        d=dict(tenant_id="a", actor_id="alice", role="operator", action="create_ticket", resource_tenant="a", purpose="support")
        d.update(overrides)
        return Request(**d)
    def test_normal_request(self): self.assertTrue(evaluate(self.request())["allow"])
    def test_cross_tenant(self): self.assertEqual(evaluate(self.request(resource_tenant="b"))["reason"], "tenant_boundary")
    def test_role(self): self.assertEqual(evaluate(self.request(action="refund"))["reason"], "insufficient_role")
    def test_approval(self): self.assertEqual(evaluate(self.request(role="approver",action="refund"))["reason"], "human_approval_required")
    def test_approved(self): self.assertTrue(evaluate(self.request(role="approver",action="refund",approved=True))["allow"])
    def test_purpose(self): self.assertEqual(evaluate(self.request(purpose=""))["reason"], "missing_context")
    def test_audit(self):
        r=self.request(); a=audit_record(r,evaluate(r)); self.assertNotIn("alice",str(a));self.assertEqual(len(a["digest"]),64)

if __name__ == "__main__": unittest.main()
