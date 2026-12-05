const reminderMetricRoot='reminder-metrics/v1/';
const reminderEvents=['opened','exposure','opt_in','opt_out','delivered','converted'];
const reminderMetricResponse=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});

export async function reminderMetricsRoute(request,env,url,identity) {
  const uid=identity?.scope;
  if(!uid)return reminderMetricResponse({error:'sign_in_required'},401);
  const secret=env.REMINDER_METRICS_SECRET,bucket=env.BUCKET;
  if(!secret||!bucket)return reminderMetricResponse({error:'unavailable'},503);
  const now=new Date();
  const month=now.toISOString().slice(0,7);
  const prefix=reminderMetricRoot+month+'/';
  if(request.method==='GET') {
    if(!String(env.REMINDER_ANALYTICS_UIDS??'').split(',').map(value=>value.trim()).includes(uid))return reminderMetricResponse({error:'forbidden'},403);
    // Scope a page to stay within the Worker subrequest budget. Aggregate pages by summing numerators and denominators.
    const page=await bucket.list({prefix,limit:30,cursor:url.searchParams.get('cursor')||undefined});
    const rows=await Promise.all(page.objects.map(async object=>(await bucket.get(object.key))?.json()));
    const valid=rows.filter(Boolean);
    return reminderMetricResponse({month,exposed:valid.filter(row=>row.opened||row.exposure).length,
      optedIn:valid.filter(row=>row.opt_in).length,optedOut:valid.filter(row=>row.opt_out).length,
      enabledUsers:valid.filter(row=>row.opt_in||row.opt_out||row.delivered).length,
      delivered:valid.reduce((sum,row)=>sum+(row.delivered??0),0),converted:valid.reduce((sum,row)=>sum+(row.converted??0),0),
      cursor:page.truncated?page.cursor:null});
  }
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('Content-Type')!=='application/json')
    return reminderMetricResponse({error:'invalid_request'},403);
  const reader=request.body?.getReader();
  if(!reader)return reminderMetricResponse({error:'invalid_request'},400);
  const chunks=[];
  let length=0;
  for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    length+=value.byteLength;
    if(length>160){await reader.cancel();return reminderMetricResponse({error:'invalid_request'},400);}
    chunks.push(value);
  }
  let event;
  try{event=JSON.parse(await new Blob(chunks).text()).event;}catch{return reminderMetricResponse({error:'invalid_request'},400);}
  if(!reminderEvents.includes(event))return reminderMetricResponse({error:'invalid_event'},400);
  const hmac=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const signature=await crypto.subtle.sign('HMAC',hmac,new TextEncoder().encode(month+':'+uid));
  const pseudonym=Array.from(new Uint8Array(signature),value=>value.toString(16).padStart(2,'0')).join('');
  const path=prefix+pseudonym, day=now.toISOString().slice(0,10);
  for(let attempt=0;attempt<4;attempt++) {
    const object=await bucket.get(path),row=object?await object.json():{};
    const daily=row.day===day?row.daily??{}:{};
    const limit=['delivered','converted'].includes(event)?2:1;
    if((daily[event]??0)>=limit || (!['delivered','converted'].includes(event)&&row[event]))
      return reminderMetricResponse({accepted:true});
    if(event==='converted'&&(row.converted??0)>=(row.delivered??0))return reminderMetricResponse({accepted:false});
    const next={...row,day,daily:{...daily,[event]:(daily[event]??0)+1},[event]:(row[event]??0)+1};
    const onlyIf=new Headers(object?{'If-Match':object.httpEtag}:{'If-None-Match':'*'});
    if(await bucket.put(path,JSON.stringify(next),{onlyIf}))return reminderMetricResponse({accepted:true});
  }
  return reminderMetricResponse({error:'retry'},409);
}
