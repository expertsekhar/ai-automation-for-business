s.status="PENDING";s.reason=null;
const t=s.trusted,d=s.document,i=s.invoice_index;
if(!goodContext(t))return hold("session_invalid");
if(!scope(d,t)||!id(d.document_id)||!pos(d.version)||d.status!=="AUTHORIZED_TEXT"||!Array.isArray(d.source_lines)||d.source_lines.length<9||d.source_lines.length>28||d.source_lines.some(l=>typeof l!=="string"||l.length>200))return hold("document_invalid");
if(!scope(i,t)||!pos(i.version)||!iso(i.as_of)||Date.parse(i.as_of)>Date.parse(t.as_of)||Date.parse(t.as_of)-Date.parse(i.as_of)>600000||!Array.isArray(i.keys)||i.keys.length>100||i.keys.some(k=>typeof k!=="string"||!/^([A-Z0-9-]{1,50}):([A-Z0-9-]{1,50})$/.test(k))||new Set(i.keys).size!==i.keys.length)return hold("invoice_index_invalid_or_stale");
if(!Array.isArray(s.supplier_master)||s.supplier_master.length>100)return hold("supplier_master_invalid");
return emit();
