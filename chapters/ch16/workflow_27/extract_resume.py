"""Extract text from supplied synthetic PDF, not an applicant scoring tool."""
import json
from pathlib import Path
import fitz
ROOT=Path(__file__).parent
def extract(path):
    with fitz.open(path) as doc:
        lines=[]
        for page in doc:
            for line in page.get_text(sort=True).splitlines():
                if line.startswith("Skill: "):
                    lines.append({"line":len(lines)+1,"text":line})
        return lines
if __name__=="__main__":
    expected=json.loads((ROOT/"fixture.json").read_text())["document"]["lines"]
    rows=extract(ROOT/"synthetic_resume.pdf")
    assert len(rows)==4
    assert rows==expected
    assert [x["line"] for x in rows]==[1,2,3,4]
    print("PyMuPDF",fitz.VersionBind)
    print(json.dumps(rows,indent=2))
    print("3 assertions passed: 4 source lines, exact fixture match, sequential evidence references.")
    print("Extraction only; no decisions. Filtered evidence-line references, not physical page line numbers.")
