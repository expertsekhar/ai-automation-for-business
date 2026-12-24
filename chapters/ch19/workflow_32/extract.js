if(s.status!=="PENDING")return emit();
const a=s.document.source_lines;
const field=(n,key)=>{const m=a[n]?.match(new RegExp("^"+key+": (.+)$"));return m?.[1];};
const money=v=>{if(typeof v!=="string"||!/^\d{1,7}\.\d{2}$/.test(v))return null;const [w,c]=v.split(".");const value=Number(w)*100+Number(c);return int(value)?value:null;};
const invoice_no=field(0,"INVOICE"),supplier_id=field(1,"SUPPLIER"),po_id=field(2,"PO"),invoice_date=field(3,"DATE"),currency=field(4,"CURRENCY");
if(!id(invoice_no)||!id(supplier_id)||!id(po_id)||!date(invoice_date)||invoice_date>s.trusted.as_of.slice(0,10)||currency!=="USD")return hold("header_invalid");
const rows=[];
for(let k=5;k<a.length-3;k++){
 const m=a[k].match(/^ITEM: ([1-9]\d{0,5}) \| ([A-Z0-9-]{1,50}) \| (EA) \| ([1-9]\d{0,5}) \| (\d{1,7}\.\d{2}) \| (\d{1,7}\.\d{2})$/);
 if(!m)return hold("line_invalid");
 const qty=Number(m[4]),unit_minor=money(m[5]),net_minor=money(m[6]);
 if(!pos(qty)||!pos(unit_minor)||!pos(net_minor)||qty*unit_minor!==net_minor||!int(qty*unit_minor))return hold("line_arithmetic_invalid");
 rows.push({po_line:m[1],sku:m[2],uom:m[3],qty,unit_minor,net_minor,source_line:k+1});
}
if(!rows.length||rows.length>20||new Set(rows.map(r=>r.po_line)).size!==rows.length)return hold("line_identity_invalid");
const subtotal_minor=money(field(a.length-3,"SUBTOTAL")),tax_minor=money(field(a.length-2,"TAX")),total_minor=money(field(a.length-1,"TOTAL")),calculated=rows.reduce((sum,r)=>sum+r.net_minor,0);
if(!pos(subtotal_minor)||!int(tax_minor)||!pos(total_minor)||calculated!==subtotal_minor||subtotal_minor+tax_minor!==total_minor||!int(calculated))return hold("totals_invalid");
s.canonical_invoice={invoice_no,supplier_id,po_id,invoice_date,currency,lines:rows,subtotal_minor,tax_minor,total_minor};
return emit();
