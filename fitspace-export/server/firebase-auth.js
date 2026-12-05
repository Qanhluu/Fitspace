export const cookieId='__Host-fitspace-id';
export const cookieRefresh='__Host-fitspace-refresh';
const secure='; Path=/; Secure; HttpOnly; SameSite=Lax';
export const cookie=(name,value,seconds)=>name+'='+encodeURIComponent(value)+'; Max-Age='+seconds+secure;
const getCookie=(request,name)=>{
  const value=(request.headers.get('Cookie')??'').split(';').map(item=>item.trim())
    .find(item=>item.startsWith(name+'='));
  try {return value?decodeURIComponent(value.slice(name.length+1)):null;}
  catch {return null;}
};
export const answer=(value,status=200,cookies=[])=>{
  const headers=new Headers({'Cache-Control':'no-store'});
  cookies.forEach(value=>headers.append('Set-Cookie',value));
  return Response.json(value,{status,headers});
};
export async function firebase(apiKey,operation,payload) {
  const response=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+operation+'?key='+encodeURIComponent(apiKey),{
    method:'POST',signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
  });
  return {ok:response.ok,data:await response.json()};
}
function sessionCookies(idToken,refreshToken) {
  return [cookie(cookieId,idToken,3600),cookie(cookieRefresh,refreshToken,30*24*3600)];
}
export async function firebaseUser(request,apiKey) {
  const token=getCookie(request,cookieId);
  if(!apiKey||!token) return null;
  const response=await firebase(apiKey,'lookup',{idToken:token});
  const user=response.ok?response.data.users?.[0]:null;
  return user?.localId ? {id:'firebase:'+user.localId,email:user.email,scope:user.localId,verified:!!user.emailVerified,token} : null;
}
export async function authAction(request,url,apiKey) {
  if(!apiKey) return answer({error:'auth_unavailable'},503);
  if(request.method!=='POST' || request.headers.get('Origin')!==url.origin ||
    request.headers.get('Content-Type')!=='application/json') return answer({error:'invalid_request'},403);
  const action=url.pathname.slice('/api/auth/'.length);
  if(action==='logout') return answer({signedIn:false},200,[cookie(cookieId,'',0),cookie(cookieRefresh,'',0)]);
  if(action==='refresh') {
    const refresh=getCookie(request,cookieRefresh);
    if(!refresh) return answer({error:'sign_in_required'},401);
    const response=await fetch('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{
      method:'POST',signal:AbortSignal.timeout(8000),body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh}),
    });
    if(!response.ok) return answer({error:'sign_in_required'},401);
    const session=await response.json();
    return answer({signedIn:true},200,sessionCookies(session.id_token,session.refresh_token));
  }
  if(action==='verify') {
    const token=getCookie(request,cookieId);
    if(!token) return answer({error:'sign_in_required'},401);
    const result=await firebase(apiKey,'sendOobCode',{requestType:'VERIFY_EMAIL',idToken:token});
    return answer({sent:result.ok},result.ok?200:400);
  }
  if(!['register','login','reset'].includes(action)) return answer({error:'not_found'},404);
  const input=await request.text();
  if(input.length>2048) return answer({error:'invalid_request'},400);
  let payload;
  try {payload=JSON.parse(input);} catch {return answer({error:'invalid_request'},400);}
  const email=typeof payload?.email==='string'?payload.email.trim():'';
  const password=typeof payload?.password==='string'?payload.password:'';
  if(!email || email.length>254 || (action!=='reset' && (password.length<(action==='register'?8:1)||password.length>128))) {
    return answer({error:'invalid_credentials'},400);
  }
  if(action==='reset') {
    const result=await firebase(apiKey,'sendOobCode',{requestType:'PASSWORD_RESET',email});
    if(!result.ok && !['EMAIL_NOT_FOUND','USER_NOT_FOUND'].includes(result.data.error?.message))
      return answer({error:'auth_failed'},400);
    return answer({sent:true});
  }
  const result=await firebase(apiKey,action==='register'?'signUp':'signInWithPassword',{email,password,returnSecureToken:true});
  if(!result.ok) return answer({error:'auth_failed'},400);
  const session=result.data;
  const verification=action==='register'
    ? await firebase(apiKey,'sendOobCode',{requestType:'VERIFY_EMAIL',idToken:session.idToken}).catch(()=>null)
    : null;
  return answer({signedIn:true,scope:session.localId,email:session.email,verificationSent:!!verification?.ok},200,sessionCookies(session.idToken,session.refreshToken));
}
