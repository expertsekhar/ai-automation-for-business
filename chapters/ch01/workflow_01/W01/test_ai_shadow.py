import unittest
from ai_shadow import build_request, check_candidate, parse_response

def response(value):
    import json
    return {"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":json.dumps(value)}]}]}

class TestShadow(unittest.TestCase):
    def test_valid(self):
        v=parse_response(response({"category":"SALES","rationale":"Presales"}))
        self.assertEqual(v,{"candidate":"SALES","status":"proposal_only","final_route":"REVIEW"})
    def test_invalid_category(self):
        self.assertEqual(check_candidate({"category":"DELETE","rationale":"x"})["status"],"invalid_model_output")
    def test_extra_field(self):
        self.assertEqual(check_candidate({"category":"SALES","rationale":"x","send":True})["status"],"invalid_model_output")
    def test_incomplete(self):
        self.assertEqual(parse_response({"status":"incomplete"})["final_route"],"REVIEW")
    def test_refusal(self):
        self.assertEqual(parse_response({"status":"completed","output":[{"type":"message","content":[{"type":"refusal","refusal":"No"}]}]})["status"],"invalid_model_output")
    def test_malformed(self):
        self.assertEqual(parse_response({"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":"not json"}]}]})["status"],"invalid_model_output")
    def test_multiple_outputs(self):
        v=response({"category":"SALES","rationale":"x"});v["output"]*=2
        self.assertEqual(parse_response(v)["status"],"invalid_model_output")
    def test_long(self):
        self.assertEqual(check_candidate({"category":"SALES","rationale":"x"*250})["status"],"invalid_model_output")
    def test_request(self):
        q=build_request("compatible-model","fictional message")
        self.assertEqual(q["input"][1]["content"],"fictional message")
        self.assertTrue(q["text"]["format"]["strict"])
        self.assertNotIn("tools",q)
        self.assertFalse(q["store"])

if __name__=="__main__":
    unittest.main(verbosity=2)
