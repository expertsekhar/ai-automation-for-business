if(s.status!=="PENDING")return emit();
const b=s.snapshot,c=s.reviewed_invoice.invoice,p=b.po;
const byLine=new Map(p.lines.map(l=>[l.po_line,l]));
const accepted=new Map(p.lines.map(l=>[l.po_line,0]));
for(const g of b.receipts)if(g.status==="ACCEPTED")accepted.set(g.po_line,accepted.get(g.po_line)+g.qty);
if(p.lines.some(l=>!int(accepted.get(l.po_line))||accepted.get(l.po_line)>l.ordered_qty||l.prior_invoiced_qty>accepted.get(l.po_line)))return hold("snapshot_quantity_inconsistent");
const comparisons=[];
for(const l of c.lines){
 const q=byLine.get(l.po_line);
 if(!q){comparisons.push({po_line:l.po_line,status:"EXCEPTION",reasons:["PO_LINE_NOT_FOUND"]});continue;}
 const received=accepted.get(q.po_line),open_order=q.ordered_qty-q.prior_invoiced_qty,open_receipt=received-q.prior_invoiced_qty,available=Math.min(open_order,open_receipt);
 const reasons=[];
 if(l.sku!==q.sku||l.uom!==q.uom)reasons.push("ITEM_OR_UOM_MISMATCH");
 if(l.unit_minor!==q.unit_minor)reasons.push("UNIT_PRICE_MISMATCH");
 if(l.qty>open_order)reasons.push("ORDER_QUANTITY_EXCEEDED");
 if(l.qty>open_receipt)reasons.push("RECEIPT_QUANTITY_EXCEEDED");
 comparisons.push({po_line:l.po_line,invoice_qty:l.qty,invoice_unit_minor:l.unit_minor,po_unit_minor:q.unit_minor,ordered_qty:q.ordered_qty,accepted_qty:received,prior_invoiced_qty:q.prior_invoiced_qty,available_qty:available,status:reasons.length?"EXCEPTION":"MATCHED",reasons});
}
s.comparisons=comparisons;
return emit();
