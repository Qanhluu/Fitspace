import test from 'node:test';
import assert from 'node:assert/strict';
import {firestoreAccount} from '../server/firestore.js';
import {authAction} from '../server/firebase-auth.js';

test('Firebase registration, verification, login, reset, refresh and logout use server cookies', async()=>{
  const original=globalThis.fetch, calls=[];
  globalThis.fetch=async(url,options)=>{
    calls.push([url,options.body]);
    return Response.json({localId:'uid-a',email:'a@example.test',idToken:'id',refreshToken:'refresh',id_token:'id2',refresh_token:'refresh2'});
  };
  try {
    const invoke=(action,cookie)=> {
      const url=new URL('https://fitspace.example/api/auth/'+action);
      return authAction(new Request(url,{method:'POST',headers:{Origin:url.origin,'Content-Type':'application/json',Cookie:cookie??''},body:JSON.stringify({email:'a@example.test',password:'example-password'})}),url,'public-key');
    };
    assert.equal((await (await invoke('register')).json()).verificationSent,true);
    assert.match((await invoke('login')).headers.get('Set-Cookie'),/Secure; HttpOnly/);
    assert.equal((await invoke('reset')).status,200);
    assert.match((await invoke('refresh','__Host-fitspace-refresh=refresh')).headers.get('Set-Cookie'),/id2/);
    assert.match((await invoke('logout')).headers.get('Set-Cookie'),/Max-Age=0/);
    assert.ok(calls.some(([,body])=>String(body).includes('VERIFY_EMAIL')));
  } finally {globalThis.fetch=original;}
});

test('Firestore commits UID-scoped documents atomically and retries cannot replace a changed head',async()=>{
  const original=globalThis.fetch;
  const documents=new Map();
  globalThis.fetch=async(url,options)=>{
    const path=url.split('/v1/')[1];
    if(options.method==='GET') return documents.has(path)?Response.json(documents.get(path)):new Response(null,{status:404});
    const {writes}=JSON.parse(options.body), head=writes.at(-1);
    assert.ok(writes.every(write=>write.update.name.includes('/users/'+(options.headers.Authorization==='Bearer a'?'uid-a':'uid-b')+'/')));
    const stored=documents.get(head.update.name);
    if(stored && (head.currentDocument.exists===false || head.currentDocument.updateTime!==stored.updateTime)) return new Response(null,{status:409});
    const updateTime=String(documents.size);
    writes.forEach(({update})=>documents.set(update.name,{...update,updateTime}));
    return Response.json({writeResults:writes.map(()=>({updateTime}))});
  };
  try {
    const a=firestoreAccount('fitspace-demo',{scope:'uid-a',token:'a'});
    const b=firestoreAccount('fitspace-demo',{scope:'uid-b',token:'b'});
    const snapshot={version:1,workouts:{routines:[],history:[{id:'local-session'}]},nutrition:null};
    assert.ok(await a.write(snapshot,null));
    assert.equal(await a.write(snapshot,null),false);
    assert.equal(await b.head(),null);
    assert.deepEqual((await a.read(await a.head())).workouts.history,snapshot.workouts.history);
  } finally {globalThis.fetch=original;}
});
