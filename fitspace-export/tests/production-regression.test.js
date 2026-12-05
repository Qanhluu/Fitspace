import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../server/worker.js';
import {analyzeWorkout} from '../public/workout-session.js';
import {mergeHistory,readHistoryBackup} from '../public/history-backup.js';

test('workout analysis excludes timed and assisted load and compares long histories without recursive traversal',()=>{
  const current={routineId:'a',durationSeconds:90,sets:{
    bench:[{weight:40,reps:10,kind:'working'}],
    plank:[{weight:20,reps:30,kind:'working'}],
    pull:[{weight:30,reps:8,kind:'working'}],
  },targets:{plank:{measure:'seconds'},pull:{loadMode:'assistance'}}};
  const history=Array.from({length:4000},()=>({routineId:'a',sets:{bench:[{weight:39,reps:10}]},durationSeconds:60}));
  const result=analyzeWorkout(current,history);
  assert.equal(result.volume,400);
  assert.equal(result.previousVolume,390);
  assert.deepEqual(Object.keys(result.prByExercise),['bench']);
});
test('backup import preserves RIR, type and duration and deduplicates session IDs without dropping a distinct session',()=>{
  const id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',second='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  const source={date:'2026-12-04',completedAt:'2026-12-04T12:00:00Z',durationSeconds:1400,routineId:'upper',sessionId:id,
    sets:{bench:[{reps:8,weight:40,rir:2,kind:'drop',completed:true}]},targets:{bench:{perSide:true,loadMode:'external',sets:3,min:8,max:12}}};
  const parsed=readHistoryBackup(JSON.stringify({format:'fitspace-history',version:1,history:[source]}),key=>key==='bench')[0];
  assert.equal(parsed.sets.bench[0].rir,2);assert.equal(parsed.sets.bench[0].kind,'drop');
  assert.equal(parsed.durationSeconds,1400);assert.equal(parsed.targets.bench.min,8);
  assert.equal(mergeHistory([parsed],[{...parsed,date:'2026-12-05'}]).length,1);
  assert.equal(mergeHistory([parsed],[{...parsed,sessionId:second}]).length,2);
});
test('snapshot transport rejects unsigned identities, expired tokens, mismatched UID and stale revision',async()=>{
  const prev=globalThis.fetch,objects=new Map();
  let etag=0,providerOffline=false;
  const env={FIREBASE_WEB_API_KEY:'fixture',BUCKET:{
    async get(key){const row=objects.get(key);return row?{httpEtag:row.etag,body:row.body}:null;},
    async put(key,body,{onlyIf}){
      const row=objects.get(key);
      if(onlyIf.get('If-None-Match')&&row||onlyIf.get('If-Match')&&onlyIf.get('If-Match')!==row?.etag)return null;
      const result={etag:'"'+ ++etag+'"',body};objects.set(key,result);return {httpEtag:result.etag};
    },
  }};
  globalThis.fetch=async (_url,options)=>{
    if(providerOffline)throw Error('offline');
    const {idToken}=JSON.parse(options.body);
    return Response.json(['a','b'].includes(idToken)?{users:[{localId:idToken,email:idToken+'@example.test'}]}:{error:{message:'TOKEN_EXPIRED'}},{status:['a','b'].includes(idToken)?200:400});
  };
  const origin='https://fitspace.example';
  const put=(uid,scope,revision)=>new Request(origin+'/api/account/snapshot',{method:'PUT',
    headers:{Origin:origin,'Content-Type':'application/json','X-Fitspace-Scope':scope,Cookie:'__Host-fitspace-id='+uid,
      ...(revision?{'If-Match':revision}:{'If-None-Match':'*'})},body:JSON.stringify({version:1,workouts:{routines:[],history:[]},nutrition:null})});
  try {
    const forged=new Request(origin+'/api/account/snapshot',{headers:{'oai-authenticated-user-id':'firebase:a'}});
    assert.equal((await worker.fetch(forged,env)).status,401);
    assert.equal((await worker.fetch(put('expired','a'),env)).status,401);
    const first=await worker.fetch(put('a','a'),env);assert.equal(first.status,200);
    assert.equal((await worker.fetch(put('b','a',first.headers.get('ETag')),env)).status,409);
    const second=await worker.fetch(put('a','a',first.headers.get('ETag')),env);assert.equal(second.status,200);
    assert.equal((await worker.fetch(put('a','a',first.headers.get('ETag')),env)).status,412);
    providerOffline=true;
    assert.equal((await worker.fetch(put('a','a',second.headers.get('ETag')),env)).status,503);
    assert.equal(objects.size,1);
  }finally{globalThis.fetch=prev;}
});

test('membership restore denies expired and past-due subscriptions and live checkout stays disabled',async()=>{
  const {membershipRoute,membershipAllowsMealAI}=await import('../server/membership.js');
  const original=globalThis.fetch,identity={scope:'a',verified:true};
  let status='active',periodEnd=Date.now()/1000+100;
  const env={BUCKET:{get:async key=>key.endsWith('/a')?{json:async()=>({mode:'live',customer:'cus_test'})}:null},
    BILLING_MODE:'live',STRIPE_SECRET_KEY:'sk_live_fixture',STRIPE_PRICE_ID:'price_current',STRIPE_ALLOWED_PRICE_IDS:'price_old',
    BILLING_CHECKOUT_ENABLED:'true',MEMBERSHIP_ENFORCE_AI:'true'};
  globalThis.fetch=async url=>{
    assert.match(String(url),/subscriptions\?customer=cus_test/);
    return Response.json({data:[{status,cancel_at_period_end:true,items:{data:[{price:{id:'price_old'},current_period_end:periodEnd}]}}],has_more:false});
  };
  const invoke=(route,method)=>{
    const url=new URL('https://fit.example/api/membership/'+route);
    return membershipRoute(new Request(url,{method,headers:{Origin:url.origin}}),env,url,identity);
  };
  try {
    const live=await (await invoke('status','GET')).json();
    assert.equal(live.tier,'pro');assert.equal(live.cancels,true);assert.equal(live.checkout,false);
    assert.equal(await membershipAllowsMealAI(env,identity),true);
    assert.equal((await invoke('checkout','POST')).status,503);
    periodEnd=Date.now()/1000-1;
    assert.equal((await (await invoke('restore','POST')).json()).status,'expired');
    status='past_due';periodEnd=Date.now()/1000+100;
    assert.equal(await membershipAllowsMealAI(env,identity),false);
    assert.equal(await membershipAllowsMealAI(env,{scope:'b'}),false);
  }finally{globalThis.fetch=original;}
});

test('completed-day dashboard keeps a nullable routine candidate and finishing bypasses validation on untouched sets',async()=>{
  const {readFile}=await import('node:fs/promises');
  const source=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
  assert.match(source,/const routine=data\.active\?\?\(completedToday\?null:todayRoutines\[0\]\)/);
  assert.match(source,/<form id="workout-form" novalidate>/);
});
