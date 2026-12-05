const SHARE_ROOT='routine-sharing/v1/';
const shareId=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value);
const shareResponse=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const shareText=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const shareGoals=['strength','muscle','fitness','mobility'];
const shareLevels=['beginner','intermediate','advanced'];
const shareEquip=['bodyweight','dumbbell','barbell','machine','cable','kettlebell','resistance-band','other'];
const sharePath=id=>SHARE_ROOT+'plans/'+id;
const ownerPath=(uid,id='')=>SHARE_ROOT+'owners/'+encodeURIComponent(uid)+'/'+id;
async function pseudonym(value,secret) {
  const signingKey=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC',signingKey,new TextEncoder().encode(value)))].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function getPlan(bucket,id) {
  const object=await bucket.get(sharePath(id));
  return object?{record:await object.json(),etag:object.httpEtag}:null;
}
function validatePublication(input) {
  const source=input?.routine,names={en:shareText(source?.names?.en,70),vi:shareText(source?.names?.vi,70)};
  const ids=source?.ids;
  if(!names.en||!names.vi||!Array.isArray(ids)||!ids.length||ids.length>12||new Set(ids).size!==ids.length||
     ids.some(id=>typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)))return null;
  const targets={},instructions={},equipment=[];
  for(const id of ids) {
    const raw=source.targets?.[id]??{};
    const fields={sets:[3,1,30],min:[8,1,999],max:[12,1,999],rest:[90,5,600],rpe:[8,1,10]};
    const target=Object.fromEntries(Object.entries(fields).map(([name,[fallback]])=>[name,Number(raw[name]??fallback)]));
    if(Object.entries(fields).some(([name,[,min,max]])=>!Number.isFinite(target[name])||target[name]<min||target[name]>max)||target.max<target.min||!Number.isInteger(target.sets))return null;
    targets[id]={...target,perSide:raw.perSide===true};
    instructions[id]=shareText(input.instructions?.[id],380);
  }
  for(const item of Array.isArray(input.equipment)?input.equipment:[])if(shareEquip.includes(item)&&!equipment.includes(item))equipment.push(item);
  const minutes=Number(input.minutes),days=Number(input.days);
  const description=shareText(input.description,800),creator=shareText(input.creator,60);
  if(!description||!creator||!shareGoals.includes(input.goal)||!shareLevels.includes(input.level)||!equipment.length||
     !Number.isInteger(minutes)||minutes<5||minutes>180||!Number.isInteger(days)||days<1||days>7)return null;
  return {routine:{names,ids,targets,day:null},instructions,equipment,minutes,days,description,creator,goal:input.goal,level:input.level};
}
function publicPlan(record) {
  const {id,version,status,approvedCreator,content}=record;
  return {id,version,status,approvedCreator,...content};
}
async function shareList(bucket,prefix,limit=50) {
  return (await bucket.list({prefix,limit})).objects;
}
async function shareCount(bucket,prefix) {
  let count=0,cursor;
  do {
    const page=await bucket.list({prefix,cursor,limit:1000});
    count+=page.objects.length;cursor=page.truncated?page.cursor:null;
  } while(cursor && count<10000);
  return count;
}
async function shareView(bucket,id) {
  const path=SHARE_ROOT+'views/'+id;
  for(let attempt=0;attempt<4;attempt++){
    const previous=await bucket.get(path);
    const value=previous?Number(await previous.text()):0;
    const onlyIf=new Headers(previous?{'If-Match':previous.httpEtag}:{'If-None-Match':'*'});
    if(await bucket.put(path,String(value+1),{onlyIf}))return;
  }
}
export async function referralSignup(bucket,id,uid,secret) {
  if(!bucket||!shareId(id))return;
  const plan=await getPlan(bucket,id);
  if(!plan||plan.record.status==='revoked'||plan.record.owner===uid)return;
  const visitor=await pseudonym('signup:'+uid,secret);
  const marker=await bucket.put(SHARE_ROOT+'referral-unique/'+visitor,'1',{onlyIf:new Headers({'If-None-Match':'*'})});
  if(marker)await bucket.put(SHARE_ROOT+'signups/'+id+'/'+visitor,'1');
}

export async function routineSharing(request,env,url,identity) {
  const bucket=env.BUCKET,uid=identity?.scope;
  if(!bucket)return shareResponse({error:'unavailable'},503);
  const admin=Boolean(uid&&String(env.ROUTINE_MODERATOR_UIDS??'').split(',').map(x=>x.trim()).includes(uid));
  const approvedCreator=Boolean(uid&&String(env.ROUTINE_CREATOR_UIDS??'').split(',').map(x=>x.trim()).includes(uid));
  const action=url.pathname.slice('/api/routines/'.length),id=url.searchParams.get('id');
  if(request.method==='GET') {
    if(action==='catalog') {
      const indexed=await shareList(bucket,SHARE_ROOT+'catalog/',100);
      const rows=await Promise.all(indexed.map(object=>getPlan(bucket,object.key.split('/').at(-1))));
      return shareResponse({moderator:admin,items:rows.filter(row=>row?.record.status==='listed').map(row=>publicPlan(row.record))});
    }
    if(action==='preview'&&shareId(id)) {
      const row=await getPlan(bucket,id);
      if(!row||row.record.status==='revoked')return shareResponse({error:'not_found'},404);
      return shareResponse({item:publicPlan(row.record),scope:uid??null,saves:await shareCount(bucket,SHARE_ROOT+'imports/'+id+'/')});
    }
    if(action==='mine'&&uid) {
      const objects=await shareList(bucket,ownerPath(uid));
      const rows=await Promise.all(objects.map(object=>getPlan(bucket,object.key.split('/').at(-1))));
      return shareResponse({items:await Promise.all(rows.filter(row=>row?.record.owner===uid).map(async ({record})=>({
        ...publicPlan(record),saves:await shareCount(bucket,SHARE_ROOT+'imports/'+record.id+'/'),
        signups:await shareCount(bucket,SHARE_ROOT+'signups/'+record.id+'/'),
        views:Number(await (await bucket.get(SHARE_ROOT+'views/'+record.id))?.text())||0,
      })))});
    }
    if(action==='moderation'&&admin) {
      const queued=await shareList(bucket,SHARE_ROOT+'review/');
      const reported=await shareList(bucket,SHARE_ROOT+'flags/');
      const rows=await Promise.all(queued.map(object=>getPlan(bucket,object.key.split('/').at(-1))));
      const reports=await Promise.all(reported.map(async object=>({key:object.key,...await (await bucket.get(object.key))?.json()})));
      return shareResponse({items:rows.filter(row=>row?.record.status==='pending').map(row=>publicPlan(row.record)),reports});
    }
    return shareResponse({error:'forbidden'},403);
  }
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('Content-Type')!=='application/json')return shareResponse({error:'request'},403);
  const reader=request.body?.getReader(),chunks=[];
  let size=0;
  if(!reader)return shareResponse({error:'input'},400);
  for(;;){
    const {done,value}=await reader.read();if(done)break;
    size+=value.byteLength;
    if(size>24000){await reader.cancel();return shareResponse({error:'size'},413);}
    chunks.push(value);
  }
  let input;
  try{input=JSON.parse(await new Blob(chunks).text());}catch{return shareResponse({error:'input'},400);}
  if(!input||typeof input!=='object')return shareResponse({error:'input'},400);
  if(action==='view'&&shareId(input.id)){
    const row=await getPlan(bucket,input.id);
    if(row&&row.record.status!=='revoked')await shareView(bucket,input.id);
    return shareResponse({ok:true});
  }
  if(!uid)return shareResponse({error:'signin'},401);
  if(action==='publish') {
    if(!identity.verified)return shareResponse({error:'verify'},403);
    const content=validatePublication(input);
    if(!content)return shareResponse({error:'input'},400);
    const previous=input.id?shareId(input.id)?await getPlan(bucket,input.id):null:null;
    if(input.id&&(!previous||previous.record.owner!==uid||previous.record.status==='revoked'))return shareResponse({error:'forbidden'},403);
    const nextId=previous?.record.id??crypto.randomUUID().replaceAll('-','');
    const ownerKey=ownerPath(uid,nextId);
    if(!previous&&(await shareList(bucket,ownerPath(uid),30)).length>=30)return shareResponse({error:'quota'},429);
    const record={id:nextId,owner:uid,version:(previous?.record.version??0)+1,
      approvedCreator,status:input.review===true?'pending':'link',content};
    if(!previous)await bucket.put(ownerKey,'1');
    const onlyIf=new Headers(previous?{'If-Match':previous.etag}:{'If-None-Match':'*'});
    if(!await bucket.put(sharePath(nextId),JSON.stringify(record),{onlyIf}))return shareResponse({error:'conflict'},409);
    await bucket.delete(SHARE_ROOT+'catalog/'+nextId);
    if(record.status==='pending')await bucket.put(SHARE_ROOT+'review/'+nextId,'1');
    else await bucket.delete(SHARE_ROOT+'review/'+nextId);
    return shareResponse({item:publicPlan(record)});
  }
  if(!shareId(input.id))return shareResponse({error:'input'},400);
  const row=await getPlan(bucket,input.id);
  if(!row||row.record.status==='revoked')return shareResponse({error:'not_found'},404);
  const record=row.record;
  if(action==='import'||action==='report'){
    const visitor=await pseudonym(action+':'+uid,env.FIREBASE_WEB_API_KEY+':'+input.id);
    if(action==='report'){
      const reason=shareText(input.reason,280);
      if(!reason)return shareResponse({error:'input'},400);
      await bucket.put(SHARE_ROOT+'flags/'+input.id+'/'+visitor,JSON.stringify({id:input.id,reason}),{onlyIf:new Headers({'If-None-Match':'*'})});
    }else if(record.owner!==uid){
      await bucket.put(SHARE_ROOT+'imports/'+input.id+'/'+visitor,'1',{onlyIf:new Headers({'If-None-Match':'*'})});
    }
    return shareResponse({ok:true});
  }
  const canRevoke=action==='revoke'&&(admin||record.owner===uid);
  const canReview=admin&&['approve','decline'].includes(action)&&record.status==='pending'&&input.version===record.version;
  if(!canRevoke&&!canReview)return shareResponse({error:'forbidden'},403);
  record.status=canRevoke||action==='decline'?'revoked':'listed';
  if(!await bucket.put(sharePath(record.id),JSON.stringify(record),{onlyIf:new Headers({'If-Match':row.etag})}))return shareResponse({error:'conflict'},409);
  if(record.status==='listed')await bucket.put(SHARE_ROOT+'catalog/'+record.id,'1');
  else await bucket.delete(SHARE_ROOT+'catalog/'+record.id);
  await bucket.delete(SHARE_ROOT+'review/'+record.id);
  return shareResponse({ok:true});
}

export async function revokeAccountRoutines(bucket,uid) {
  const rows=await shareList(bucket,ownerPath(uid));
  for(const entry of rows) {
    const id=entry.key.split('/').at(-1),plan=await getPlan(bucket,id);
    if(!plan || plan.record.owner!==uid)continue;
    const onlyIf=new Headers({'If-Match':plan.etag});
    const redacted={id,owner:uid,status:'revoked',version:plan.record.version,content:{routine:{names:{en:'Removed routine',vi:'Lịch đã gỡ'},ids:[]},equipment:[]}};
    if(!await bucket.put(sharePath(id),JSON.stringify(redacted),{onlyIf}))throw Error('publication changed');
    await bucket.delete([SHARE_ROOT+'catalog/'+id,SHARE_ROOT+'review/'+id]);
  }
}
