import unittest
from command_centre import CommandCentre

class TestCentre(unittest.TestCase):
    def setUp(self): self.cc=CommandCentre()
    def test_low_risk(self): self.assertEqual(self.cc.submit("a","support_route","1",{})["status"],"executed")
    def test_high_risk(self): self.assertEqual(self.cc.submit("a","invoice_review","1",{})["status"],"awaiting_approval")
    def test_authorized_approval(self):
        self.cc.submit("a","invoice_review","1",{})
        self.assertEqual(self.cc.approve("a","1","finance_manager")["status"],"executed")
    def test_wrong_role(self):
        self.cc.submit("a","invoice_review","1",{})
        with self.assertRaises(PermissionError): self.cc.approve("a","1","employee")
    def test_cross_tenant(self):
        self.cc.submit("a","invoice_review","1",{})
        with self.assertRaises(KeyError): self.cc.approve("b","1","finance_manager")
    def test_idempotent(self):
        self.cc.submit("a","support_route","1",{})
        self.cc.submit("a","support_route","1",{})
        self.assertEqual(len(self.cc.events),2)
    def test_conflicting_key(self):
        self.cc.submit("a","support_route","1",{})
        with self.assertRaises(ValueError): self.cc.submit("a","lead_followup","1",{})
    def test_audit(self):
        self.cc.submit("a","invoice_review","1",{})
        self.cc.approve("a","1","finance_manager")
        self.assertEqual([e["event"] for e in self.cc.audit("a","1")], ["submitted","awaiting_approval","approved","executed"])
    def test_unknown_workflow(self):
        with self.assertRaises(ValueError): self.cc.submit("a","wire_transfer","1",{})
    def test_double_approval(self):
        self.cc.submit("a","invoice_review","1",{})
        self.cc.approve("a","1","finance_manager")
        with self.assertRaises(ValueError): self.cc.approve("a","1","finance_manager")

if __name__ == "__main__": unittest.main()
