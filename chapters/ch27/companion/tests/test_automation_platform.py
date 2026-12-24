import unittest, tempfile, os, sys
sys.path.insert(0,os.path.dirname(os.path.dirname(__file__)))
from automation_platform import Platform

class PlatformTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.p=Platform(os.path.join(self.tmp.name,'jobs.db'))
        self.job=self.p.submit('tenant-a','saas_onboarding',{'user':'demo@example.test'})
    def tearDown(self):
        self.p.db.close();self.tmp.cleanup()
    def test_tenant_isolation(self):
        with self.assertRaises(KeyError): self.p.get('tenant-b',self.job)
    def test_requires_approval(self):
        self.assertEqual(self.p.process('tenant-a',self.job),'approval_required')
        self.assertEqual(self.p.get('tenant-a',self.job)['status'],'pending')
    def test_outbox_only_after_approval(self):
        self.assertEqual(self.p.pending_events('tenant-a'),[])
        self.assertEqual(self.p.process('tenant-a',self.job,approved=True),'completed')
        self.assertEqual(len(self.p.pending_events('tenant-a')),1)
    def test_idempotent_completion(self):
        self.p.process('tenant-a',self.job,approved=True)
        self.p.process('tenant-a',self.job,approved=True)
        self.assertEqual(len(self.p.pending_events('tenant-a')),1)
    def test_tenant_scoped_delivery(self):
        self.p.process('tenant-a',self.job,approved=True)
        event=self.p.pending_events('tenant-a')[0]['id']
        with self.assertRaises(KeyError): self.p.mark_delivered('tenant-b',event)
        self.p.mark_delivered('tenant-a',event)
        self.assertEqual(self.p.pending_events('tenant-a'),[])
    def test_bounded_failure(self):
        self.assertEqual(self.p.process('tenant-a',self.job,approved=True,simulate_failure=True),'retry')
        self.p.db.execute('UPDATE jobs SET next_at=0 WHERE id=?',(self.job,));self.p.db.commit()
        self.assertEqual(self.p.process('tenant-a',self.job,approved=True,simulate_failure=True),'retry')
        self.p.db.execute('UPDATE jobs SET next_at=0 WHERE id=?',(self.job,));self.p.db.commit()
        self.assertEqual(self.p.process('tenant-a',self.job,approved=True,simulate_failure=True),'dead_letter')
    def test_reject_unknown_workflow(self):
        with self.assertRaises(ValueError): self.p.submit('tenant-a','unknown',{})

if __name__=='__main__': unittest.main()
