import json, copy, unittest
from pathlib import Path
from aggregate_learning import summarize
rows=json.loads(Path(__file__).with_name("aggregate_fixture.json").read_text())
class TestAggregate(unittest.TestCase):
    def test_baseline(self):
        self.assertEqual(summarize(rows),[{"cohort":"COHORT-A","status":"DISPLAY","assigned":6,"completed":4,"completion_percent":66.7},{"cohort":"COHORT-B","status":"SUPPRESSED"}])
    def test_no_learner(self):
        self.assertNotIn("learner",json.dumps(summarize(rows)))
    def test_no_total(self):
        self.assertEqual(len(summarize(rows)),2)
        self.assertNotIn("assigned",summarize(rows)[1])
    def test_minimum(self):
        with self.assertRaises(ValueError):summarize(rows,minimum=4)
    def test_duplicate(self):
        with self.assertRaises(ValueError):summarize(rows+[rows[0]])
    def test_scope(self):
        r=copy.deepcopy(rows);r[0]["tenant"]="OTHER"
        with self.assertRaises(ValueError):summarize(r)
    def test_status(self):
        r=copy.deepcopy(rows);r[0]["status"]="UNKNOWN"
        with self.assertRaises(ValueError):summarize(r)
    def test_empty(self):
        self.assertEqual(summarize([]),[])
if __name__=="__main__":unittest.main(verbosity=2)
