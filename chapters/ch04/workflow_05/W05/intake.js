// This node receives n8n webhook envelopes. Never echo raw input or headers.
// Header authentication is an upstream Webhook node responsibility.
const routes={SALES:'SALES_REVIEW',SUPPORT:'SUPPORT_REVIEW',
              BILLING:'BILLING_REVIEW',OTHER:'GENERAL_REVIEW'};
return $input.all().map(({json:envelope})=>{
    const body=envelope&&envelope.body;
    const reject=reason=>({json:{status:'REJECTED',reason,
                                  ticket_created:false}});
    if(!body||typeof body!=='object'||Array.isArray(body))
        return reject('invalid_body');
    const allowed=['category','customer_ref','enquiry_id','message'];
    if(JSON.stringify(Object.keys(body).sort())!==JSON.stringify(allowed))
        return reject('unexpected_or_missing_fields');
    if(typeof body.enquiry_id!=='string'||
        !/^E-[A-Z0-9]{3,20}$/.test(body.enquiry_id)||
        typeof body.customer_ref!=='string'||
        !/^C-[A-Z0-9]{3,20}$/.test(body.customer_ref))
        return reject('invalid_identifier');
    if(typeof body.category!=='string'||!Object.hasOwn(routes,body.category))
        return reject('invalid_category');
    if(typeof body.message!=='string'||body.message.trim().length===0||
        body.message.length>2000)
        return reject('invalid_message');
    return {json:{status:'RECEIVED_FOR_REVIEW',
        enquiry_id:body.enquiry_id,proposed_queue:routes[body.category],
        ticket_created:false}};
});
