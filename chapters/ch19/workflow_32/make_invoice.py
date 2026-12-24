"""Create a fictional text-layer invoice fixture; no real vendor or bank data."""
from pathlib import Path
import json
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
p=Path(__file__).parent
lines=json.loads((p/'fixture.json').read_text())['document']['source_lines']
c=canvas.Canvas(str(p/'synthetic_invoice.pdf'),pagesize=(612,792),pageCompression=1)
c.setTitle('Synthetic invoice for Workflow 32')
c.setFont('Helvetica',12)
c.setFillColor(HexColor('#132C43'))
for i,l in enumerate(lines):
    c.drawString(54,720-i*31,l)
c.showPage();c.save()
