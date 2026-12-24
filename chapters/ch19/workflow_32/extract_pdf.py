"""Offline text-layer exercise: extract exactly the controlled fictional source."""
from pathlib import Path
import json
from pypdf import PdfReader
p=Path(__file__).parent
pdf=PdfReader(p/'synthetic_invoice.pdf')
if len(pdf.pages)!=1:
    raise ValueError('Expected a one-page teaching fixture')
lines=[s.strip() for s in (pdf.pages[0].extract_text() or '').splitlines() if s.strip()]
expected=json.loads((p/'fixture.json').read_text())['document']['source_lines']
assert lines==expected, 'Text differs from the authorized fixture; stop for review'
assert len(lines)==10
assert lines[5].startswith('ITEM: 10') and lines[6].startswith('ITEM: 20')
print('PASS: 10 exact source lines, expected fixture order and two source-linked item lines.')
print(json.dumps(lines,indent=2))
