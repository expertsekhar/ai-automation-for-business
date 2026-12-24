import unittest
from reliability import Gate

class TestGate(unittest.TestCase):
    def test_review_only(self):
        self.assertEqual(Gate(5).run("t", "e", 1), "review_required")
    def test_duplicate(self):
        g=Gate(5);g.run("t","e",1);self.assertEqual(g.run("t","e",1),"duplicate_skipped")
    def test_budget(self):
        self.assertEqual(Gate(1).run("t","e",2),"budget_blocked")
    def test_invalid(self):
        self.assertEqual(Gate(5).run("","e",1),"invalid")
    def test_transient_recovery(self):
        self.assertEqual(Gate(5).run("t","e",1,fail_transient=2),"review_required")
    def test_retry_cap(self):
        self.assertEqual(Gate(5).run("t","e",1,fail_transient=9),"retry_exhausted")
    def test_tenant_scoped(self):
        g=Gate(5);self.assertEqual(g.run("t1","e",1),"review_required");self.assertEqual(g.run("t2","e",1),"review_required")
    def test_no_message_in_audit(self):
        g=Gate(5);g.run("t","e",1);self.assertNotIn("message",g.audit[0])

if __name__ == "__main__": unittest.main()
