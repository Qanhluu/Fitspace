import {firebaseUser,authAction,firebase,answer,cookie,cookieId,cookieRefresh} from './firebase-auth.js';
import {mealAI} from './meal-ai.js';
import {firestoreAccount} from './firestore.js';
import {routineSharing,referralSignup,revokeAccountRoutines} from './routine-sharing.js';
import {membershipRoute,membershipAllowsMealAI,membershipAllowsDeletion} from './membership.js';
import {reminderMetricsRoute} from './reminder-metrics.js';
// ASSETS is injected by the build script. Authentication is handled by Sites.
const MAX_BYTES=4*1024*1024;
const json=(value,status=200,headers={})=>Response.json(value,{
  status,headers:{'Cache-Control':'no-store',...headers}
});

async function cloud(request,env,url) {
  const apiKey=env.FIREBASE_WEB_API_KEY;
  const firestoreEnabled=env.FIRESTORE_ENABLED==='true' && Boolean(env.FIREBASE_PROJECT_ID);
  if(url.pathname.startsWith('/api/auth/')) {
    const referral=url.pathname==='/api/auth/register'?request.headers.get('X-Fitspace-Referral'):null;
    const response=await authAction(request,url,apiKey);
    if(referral&&response.ok) {
      const state=await response.clone().json();
      if(state.scope)await referralSignup(env.BUCKET,referral,state.scope,apiKey).catch(()=>{});
    }
    return response;
  }
  const identity=await firebaseUser(request,apiKey);
  if(url.pathname==='/api/reminder-metrics') return reminderMetricsRoute(request,env,url,identity);
  if(url.pathname.startsWith('/api/membership/')) return membershipRoute(request,env,url,identity);
  if(url.pathname.startsWith('/api/routines/')) return routineSharing(request,env,url,identity);
  const user=identity?.id;
  if(url.pathname==='/api/nutrition/analyze') {
    if(request.method==='POST'&&identity&&!(await membershipAllowsMealAI(env,identity)))return json({error:'pro_required'},403);
    return mealAI(request,env,url,identity?.id);
  }
  if(url.pathname==='/api/account' && request.method==='GET') return json({
    signedIn:Boolean(user),email:identity?.email ?? null,
    scope:identity?.scope??null, emailAuth:Boolean(apiKey),
    ...(identity?{emailVerified:identity.verified,firestore:firestoreEnabled}:{}),
  });
  if(url.pathname==='/api/account/delete') {
    if(!identity) return json({error:'sign_in_required'},401);
    if(request.method!=='POST' || request.headers.get('Origin')!==url.origin || request.headers.get('Content-Type')!=='application/json') return json({error:'invalid_request'},403);
    if(!env.BUCKET || !firestoreEnabled) return json({error:'deletion_unavailable'},503);
    const input=await request.text();
    if(input.length>1024) return json({error:'invalid_request'},400);
    let password;
    try { ({password}=JSON.parse(input)); } catch { return json({error:'invalid_request'},400); }
    if(typeof password!=='string' || !password || password.length>128) return json({error:'invalid_request'},400);
    const fresh=await firebase(apiKey,'signInWithPassword',{email:identity.email,password,returnSecureToken:true});
    if(!fresh.ok || fresh.data.localId!==identity.scope) return json({error:'invalid_credentials'},401);
    if(!await membershipAllowsDeletion(env,identity))return json({error:'cancel_subscription_first'},409);
    await revokeAccountRoutines(env.BUCKET,identity.scope);
    await firestoreAccount(env.FIREBASE_PROJECT_ID,{...identity,token:fresh.data.idToken}).erase();
    const path='accounts/'+encodeURIComponent(identity.id)+'/';
    await env.BUCKET.delete([path+'snapshot-v1.json',path+'meal-ai-quota.json']);
    const deleted=await firebase(apiKey,'delete',{idToken:fresh.data.idToken});
    if(!deleted.ok) return json({error:'deletion_incomplete'},502);
    return answer({deleted:true},200,[cookie(cookieId,'',0),cookie(cookieRefresh,'',0)]);
  }
  if(url.pathname!=='/api/account/snapshot') return json({error:'not_found'},404);
  if(!user) return json({error:'sign_in_required'},401);
  if(!env.BUCKET) return json({error:'storage_unavailable'},503);
  const expectedScope=request.headers.get('X-Fitspace-Scope');
  if(expectedScope!==null && expectedScope!==identity.scope)return json({error:'account_changed'},409);
  if(request.method==='PUT'&&expectedScope!==identity.scope)return json({error:'account_scope_required'},403);
  const key='accounts/'+encodeURIComponent(user)+'/snapshot-v1.json';
  const firestore=identity && firestoreEnabled?firestoreAccount(env.FIREBASE_PROJECT_ID,identity):null;
  const head=firestore?await firestore.head():null;
  if(request.method==='GET') {
    if(head) return json(await firestore.read(head),200,{ETag:'"'+head.updateTime+'"'});
    const stored=await env.BUCKET.get(key);
    if(!stored) return json({snapshot:null});
    return new Response(stored.body,{headers:{
      'Content-Type':'application/json','Cache-Control':'no-store',ETag:stored.httpEtag,
    }});
  }
  if(request.method!=='PUT') return json({error:'method_not_allowed'},405,{Allow:'GET, PUT'});
  if(request.headers.get('Origin')!==url.origin || request.headers.get('Content-Type')!=='application/json') return json({error:'invalid_request'},403);
  const match=request.headers.get('If-Match'), create=request.headers.get('If-None-Match')==='*';
  if(create===Boolean(match) || match==='*') return json({error:'revision_required'},428);
  const chunks=[];
  let length=0;
  const reader=request.body?.getReader();
  if(!reader) return json({error:'invalid_snapshot'},400);
  for(;;) {
    const {done,value}=await reader.read();
    if(done) break;
    length+=value.byteLength;
    if(length>MAX_BYTES) {await reader.cancel();return json({error:'snapshot_too_large'},413);}
    chunks.push(value);
  }
  const text=await new Blob(chunks).text();
  let data;
  try {data=JSON.parse(text);} catch {return json({error:'invalid_snapshot'},400);}
  if(data?.version!==1 || !(data.workouts===null || (Array.isArray(data.workouts?.routines) && Array.isArray(data.workouts?.history))) ||
    !(data.nutrition===null || Array.isArray(data.nutrition?.meals))) return json({error:'invalid_snapshot'},400);
  if(firestore) {
    const legacy=head?null:await env.BUCKET.get(key);
    const revision=head?'"'+head.updateTime+'"':legacy?.httpEtag;
    if(revision ? match!==revision : !create) return json({error:'snapshot_changed'},412);
    const saved=await firestore.write(data,head);
    return saved?json({saved:true},200,{ETag:'"'+saved+'"'}):json({error:'snapshot_changed'},412);
  }
  const onlyIf=new Headers(create?{'If-None-Match':'*'}:{'If-Match':match});
  const written=await env.BUCKET.put(key,text,{onlyIf,httpMetadata:{contentType:'application/json'}});
  if(!written) return json({error:'snapshot_changed'},412);
  return json({saved:true},200,{ETag:written.httpEtag});
}

export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname.startsWith('/api/')) {
      try { return await cloud(request,env,url); }
      catch {return json({error:'storage_unavailable'},503);}
    }
    if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    const path=url.pathname==='/'?'/index.html':url.pathname;
    const file=Object.hasOwn(ASSETS,path)?ASSETS[path]:null;
    if(!file) return new Response('Not found',{status:404});
    const [type,base64]=file;
    const body=request.method==='HEAD'?null:Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    return new Response(body,{headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
  },
};
