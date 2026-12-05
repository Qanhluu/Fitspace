import {currentScope,setScope,scopedKey} from './storage-scope.js';
const workoutKey=scopedKey('fitspace-data');
const nutritionKey=scopedKey('fitspace-nutrition-v1');
const rollbackKey=scopedKey('fitspace-before-cloud-restore');
const pageScope=currentScope();
const revisionKey=scopedKey('fitspace-cloud-revision-v1');
const dirtyKey=scopedKey('fitspace-cloud-dirty-v1');
const syncStatusKey=scopedKey('fitspace-cloud-sync-status');
let loadedRevision=localStorage.getItem(revisionKey);
const snapshotHeaders=()=>({'Content-Type':'application/json','X-Fitspace-Scope':pageScope??''});
function rememberRevision(etag) {
  if(!etag)return;
  loadedRevision=etag;
  localStorage.setItem(revisionKey,etag);
}
export const accountText={
  en:{
    register:'Create account',emailLogin:'Sign in',email:'Email',password:'Password',reset:'Send password reset',
    resetSent:'If this address has an account, check its inbox for the reset email.',
    loginFailed:'Could not sign in. Check the email and password.',
    registerFailed:'Could not create an account. Check the email or try signing in.',
    importGuest:'Copy workout and nutrition logs from guest mode (photos stay in guest mode).',
    passwordHint:'Use at least eight characters for a new account.',
    backToGuest:'Switch to guest mode',

    account:'FITSPACE account',guestAccount:'You can keep using FITSPACE as a guest or sign in to save your data across devices.',
    signOut:'Sign out',saveSync:'Save to account',loadSync:'Load from account',
    accountInfo:'Nutrition changes sync automatically when online. Use Save to account for workout changes; meal photos and the active workout stay on this device.',
    syncSaved:'Latest FITSPACE data is synced to your account.',syncConflict:'Account data changed on another device. Load the account copy before saving over it.',syncOffline:'Not synced now. Local data is safe; FITSPACE will retry when you are online.',
    accountOffline:'Account sync is unavailable offline. Your local data is still usable.',accountLoading:'Checking account…',
    accountSaved:'Saved to your account.',accountEmpty:'This account has no saved data yet.',accountError:'Could not sync. Try again online.',
    accountConflict:'A newer cloud copy exists. Check it before saving again.',accountOverwrite:'Replace the copy saved to your account with the data from this device?',
    accountRestore:'Replace the saved workout and nutrition logs on this device with your account copy? FITSPACE keeps a local rollback copy.',
    accountUndo:'Undo last restore',accountUndoConfirm:'Restore the device data saved before the last cloud restore?',
  },
  vi:{
    register:'Đăng ký',emailLogin:'Đăng nhập',email:'Email',password:'Mật khẩu',reset:'Gửi email đặt lại mật khẩu',
    resetSent:'Nếu email này có tài khoản, hãy kiểm tra hộp thư để đặt lại mật khẩu.',
    loginFailed:'Chưa đăng nhập được. Kiểm tra lại email và mật khẩu.',
    registerFailed:'Chưa tạo được tài khoản. Kiểm tra email hoặc thử đăng nhập.',
    importGuest:'Sao chép lịch tập và nhật ký dinh dưỡng của khách. Ảnh vẫn nằm ở chế độ khách.',
    passwordHint:'Mật khẩu mới cần ít nhất 8 ký tự.',
    backToGuest:'Chuyển về chế độ khách',

    account:'Tài khoản FITSPACE',guestAccount:'Bạn có thể tập thử ngay hoặc đăng nhập để lưu và chuyển dữ liệu giữa các thiết bị.',
    signOut:'Đăng xuất',saveSync:'Lưu lên tài khoản',loadSync:'Tải từ tài khoản',
    accountInfo:'Dữ liệu dinh dưỡng tự đồng bộ khi có mạng. Dùng Lưu lên tài khoản để đồng bộ lịch tập; ảnh món ăn và buổi đang tập vẫn lưu trên thiết bị.',
    syncSaved:'Dữ liệu FITSPACE mới nhất đã đồng bộ lên tài khoản.',syncConflict:'Dữ liệu tài khoản đã đổi trên thiết bị khác. Hãy tải bản tài khoản trước khi ghi đè.',syncOffline:'Hiện chưa đồng bộ được. Dữ liệu trên máy vẫn an toàn; FITSPACE sẽ thử lại khi có mạng.',
    accountOffline:'Chưa kết nối được tài khoản. Dữ liệu trên máy vẫn dùng được.',accountLoading:'Đang kiểm tra tài khoản…',
    accountSaved:'Đã lưu lên tài khoản.',accountEmpty:'Tài khoản này chưa có dữ liệu đã lưu.',accountError:'Chưa đồng bộ được. Hãy thử lại khi có mạng.',
    accountConflict:'Đã có bản lưu mới hơn. Kiểm tra bản đó trước khi lưu lại.',accountOverwrite:'Dùng dữ liệu trên máy này để thay bản đang lưu trên tài khoản?',
    accountRestore:'Thay lịch tập và nhật ký trên máy bằng bản lưu từ tài khoản? FITSPACE sẽ giữ bản cũ để hoàn tác.',
    accountUndo:'Hoàn tác lần tải gần nhất',accountUndoConfirm:'Khôi phục dữ liệu trên máy trước lần tải từ tài khoản?',
  },
};
const local=key=>JSON.parse(localStorage.getItem(key)??'null');
function snapshot() {
  const workout=local(workoutKey), nutrition=local(nutritionKey);
  const workouts=workout?{routines:workout.routines,history:workout.history}:null;
  return {version:1,workouts,
    profile:local(scopedKey('fitspace-onboarding-v1')),
    exercisePreferences:{exerciseFavorites:workout?.exerciseFavorites??[],recentExercises:workout?.recentExercises??[],customExercises:workout?.customExercises??[]},
    settings:{language:local('fitspace-language'),theme:local('fitspace-theme'),rest:workout?.rest??90,weeklyGoal:workout?.weeklyGoal??3,reminderMoves:workout?.reminderMoves??[],achievementSettings:workout?.achievementSettings??null},
    nutrition:nutrition?{...nutrition,meals:(nutrition.meals??[]).map(meal=>({...meal,photo:null}))}:null};
}

let lastUploadedBody;
let syncTimer,syncInFlight=false,syncAgain=false,retryListener=false;
function requestSnapshot(options={}) {
  return fetch('/api/account/snapshot',{cache:'no-store',credentials:'same-origin',...options,
    headers:{...snapshotHeaders(),...options.headers}});
}
async function runAccountSync() {
  if(!pageScope||currentScope()!==pageScope||!localStorage.getItem(dirtyKey))return;
  if(syncInFlight){syncAgain=true;return;}
  syncInFlight=true;
  const announce=status=>{
    localStorage.setItem(syncStatusKey,status);
    window.dispatchEvent(new CustomEvent('fitspace-account-sync',{detail:{status}}));
  };
  try {
    const etag=loadedRevision;
    const body=JSON.stringify(snapshot());
    if(body===lastUploadedBody){localStorage.removeItem(dirtyKey);return;}
    const options={method:'PUT',headers:etag?{'If-Match':etag}:{'If-None-Match':'*'},body};
    let response=await requestSnapshot(options);
    if(response.status===401&&currentScope()===pageScope&&(await authRequest('refresh')).ok)
      response=await requestSnapshot(options);
    if([409,412].includes(response.status)){announce('conflict');return;}
    if(!response.ok)throw Error('sync_failed');
    rememberRevision(response.headers.get('ETag'));
    lastUploadedBody=body;
    if(body===JSON.stringify(snapshot()))localStorage.removeItem(dirtyKey);
    else syncAgain=true;
    announce('saved');
  }catch{announce('offline');}
  finally{
    syncInFlight=false;
    if(syncAgain){syncAgain=false;clearTimeout(syncTimer);syncTimer=setTimeout(runAccountSync,1200);}
  }
}
export function scheduleAccountSync() {
  if(!pageScope||currentScope()!==pageScope||typeof window==='undefined')return;
  if(!retryListener){window.addEventListener('online',runAccountSync);retryListener=true;}
  localStorage.setItem(dirtyKey,'1');
  clearTimeout(syncTimer);
  syncTimer=setTimeout(runAccountSync,1200);
}
export function resumePendingAccountSync() {
  if(pageScope&&localStorage.getItem(dirtyKey)&&localStorage.getItem(syncStatusKey)!=='conflict')
    scheduleAccountSync();
}
function applyCopy(nextWorkouts,nextNutrition) {
  const beforeExercise=localStorage.getItem(workoutKey),beforeFood=localStorage.getItem(nutritionKey);
  const write=(key,value)=>value===null?localStorage.removeItem(key):localStorage.setItem(key,value);
  try {
    write(workoutKey,nextWorkouts);write(nutritionKey,nextNutrition);
  } catch(error) {
    write(workoutKey,beforeExercise);write(nutritionKey,beforeFood);
    throw error;
  }
}
const authRequest=(action,data={})=>{
  const headers={'Content-Type':'application/json'};
  if(action==='register') {
    try {
      const id=sessionStorage.getItem('fitspace-routine-referral');
      if(/^[a-f0-9]{32}$/.test(id??''))headers['X-Fitspace-Referral']=id;
    } catch {}
  }
  return fetch('/api/auth/'+action,{method:'POST',credentials:'same-origin',headers,body:JSON.stringify(data)});
};

function emailForm(root,status,t) {
  const form=document.createElement('form');
  form.className='nutrition-form';
  form.innerHTML=`<label>${t.email}<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
    <label>${t.password}<input name="password" type="password" autocomplete="current-password" maxlength="128"></label>
    <p>${t.passwordHint}</p>
    <label class="check"><input name="importGuest" type="checkbox">${t.importGuest}</label>
    <div class="account-actions"><button class="accent" type="submit" value="login">${t.emailLogin}</button>
      <button type="submit" class="outline" value="register">${t.register}</button>
      <button type="submit" class="outline" value="reset">${t.reset}</button></div>`;
  form.onsubmit=async event=>{
    event.preventDefault();
    const action=event.submitter?.value??'login';
    const data=new FormData(form);
    const email=data.get('email'),password=data.get('password');
    if(action==='register' && password.length<8) {status.textContent=t.passwordHint;return;}
    const controls=[...form.querySelectorAll('button')];
    controls.forEach(button=>button.disabled=true);
    try {
      const response=await authRequest(action,action==='reset'?{email}:{email,password});
      if(!response.ok) {status.textContent=t[action==='login'?'loginFailed':action==='register'?'registerFailed':'accountError'];return;}
      if(action==='reset') {status.textContent=t.resetSent;return;}
      const state=await response.json();
      if(!state.scope) throw Error();
      if(action==='register'&&data.has('importGuest')) {
        const guestWorkouts=local('fitspace-data'),guestNutrition=local('fitspace-nutrition-v1');
        if(guestWorkouts) localStorage.setItem('fitspace-data:account:'+state.scope,JSON.stringify({...guestWorkouts,active:null,deadline:0}));
        if(guestNutrition) localStorage.setItem('fitspace-nutrition-v1:account:'+state.scope,JSON.stringify({
          ...guestNutrition,meals:guestNutrition.meals.map(meal=>({...meal,photo:null})),
        }));
      }
      setScope(state.scope);
      location.reload();
    } catch {status.textContent=t.accountError;}
    finally {controls.forEach(button=>button.disabled=false);}
  };
  const help=document.createElement('button');
  help.type='button';help.className='outline';help.dataset.helpTopic='account';
  help.textContent=t.emailLogin==='Sign in'?'Account help':'Trợ giúp tài khoản';
  root.append(form,help);
}

let activeSyncListener,accountRequest;
export async function mountAccount(root,lang) {
  accountRequest?.abort();
  accountRequest=new AbortController();
  const {signal}=accountRequest;
  if(activeSyncListener)window.removeEventListener('fitspace-account-sync',activeSyncListener);
  if(!root) return;
  const t=accountText[lang];
  const element=(name,label)=>{const node=document.createElement(name);node.textContent=label;return node;};
  const status=element('p',t.accountLoading);
  status.setAttribute('role','status');
  root.replaceChildren(element('h2',t.account),status);
  const fetchCloud=path=>fetch(path,{cache:'no-store',credentials:'same-origin',signal});
  let state;
  try {
    const response=await fetchCloud('/api/account');
    if(!response.ok) throw Error();
    state=await response.json();
    if(currentScope() && state.scope!==currentScope() && state.emailAuth) {
      const refresh=await authRequest('refresh');
      if(refresh.ok) state=await (await fetchCloud('/api/account')).json();
    }
  } catch {status.textContent=t.accountOffline;return;}
  if(!root.isConnected) return;
  if(state.scope && state.scope!==currentScope()) {
    setScope(state.scope);
    location.reload();
    return;
  }
  if(!state.signedIn || (currentScope() && state.scope!==currentScope())) {
    status.textContent=t.guestAccount;
    if(state.emailAuth) emailForm(root,status,t);
    if(currentScope()) {
      const guest=element('button',t.backToGuest);guest.type='button';
      guest.onclick=async()=>{await authRequest('logout').catch(()=>{});setScope(null);location.reload();};
      root.append(guest);
      return;
    }
    if(!state.emailAuth) status.textContent=t.accountOffline;
    return;
  }
  status.textContent=t.accountInfo;
  const previousSync=localStorage.getItem(scopedKey('fitspace-cloud-sync-status'));
  if(['saved','conflict','offline'].includes(previousSync))status.textContent=t[{saved:'syncSaved',conflict:'syncConflict',offline:'syncOffline'}[previousSync]];
  if(localStorage.getItem(scopedKey('fitspace-cloud-dirty-v1')) && previousSync!=='conflict')scheduleAccountSync();
  if(localStorage.getItem('fitspace-account-sync-pending')==='1') {
    localStorage.removeItem('fitspace-account-sync-pending');
    scheduleAccountSync();
  }
  const onSync=event=>{if(root.isConnected)status.textContent=t[event.detail.status==='saved'?'syncSaved':event.detail.status==='conflict'?'syncConflict':'syncOffline'];};
  activeSyncListener=onSync;
  window.addEventListener('fitspace-account-sync',onSync);
  if(state.email)root.append(element('p',state.email));
  const actions=element('div','');
  actions.className='account-actions';
  root.append(actions);
  const buttons=[];
  function add(label,task) {
    const button=element('button',label);
    button.type='button';button.className='outline';
    button.onclick=async()=>{
      buttons.forEach(item=>item.disabled=true);
      try {await task();} catch {status.textContent=t.accountError;}
      finally {buttons.forEach(item=>item.disabled=false);}
    };
    buttons.push(button);actions.append(button);
  }
  async function cloud() {
    if(currentScope()!==pageScope)throw Error('account_changed');
    const response=await requestSnapshot();
    if(!response.ok) throw Error();
    const etag=response.headers.get('ETag');
    return {etag,copy:await response.json()};
  }
  add(t.saveSync,async()=>{
    const {etag}=await cloud();
    if(etag && !confirm(t.accountOverwrite)) return;
    const revision=etag?{'If-Match':etag}:{'If-None-Match':'*'};
    const body=JSON.stringify(snapshot());
    const response=await requestSnapshot({method:'PUT',headers:revision,body});
    if(response.status===412) {status.textContent=t.accountConflict;return;}
    if(!response.ok) throw Error();
    rememberRevision(response.headers.get('ETag'));
    lastUploadedBody=body;
    if(body===JSON.stringify(snapshot()))localStorage.removeItem(dirtyKey);
    status.textContent=t.accountSaved;
  });
  add(t.loadSync,async()=>{
    const {etag,copy}=await cloud();
    if(!etag) {status.textContent=t.accountEmpty;return;}
    if(copy.version!==1 || !confirm(t.accountRestore)) return;
    const workouts=local(workoutKey), nutrition=local(nutritionKey);
    const photoByMeal=new Map((nutrition?.meals??[]).map(meal=>[meal.id,meal.photo]));
    const food=copy.nutrition?{...copy.nutrition,meals:copy.nutrition.meals.map(meal=>({...meal,photo:photoByMeal.get(meal.id)??null}))}:nutrition;
    const next=copy.workouts?{active:null,deadline:0,rest:90,...workouts,...copy.workouts}:workouts;
    localStorage.setItem(rollbackKey,JSON.stringify({workouts,nutrition,profile:local(scopedKey('fitspace-onboarding-v1')),language:local('fitspace-language'),theme:local('fitspace-theme')}));
    applyCopy(JSON.stringify(next && {...next,...copy.exercisePreferences,...Object.fromEntries(['rest','weeklyGoal','achievementSettings','reminderMoves'].filter(key=>Object.hasOwn(copy.settings??{},key)).map(key=>[key,copy.settings[key]]))}),JSON.stringify(food));
    if(copy.profile) localStorage.setItem(scopedKey('fitspace-onboarding-v1'),JSON.stringify(copy.profile));
    for(const name of ['language','theme']) if(copy.settings?.[name]!=null) localStorage.setItem('fitspace-'+name,JSON.stringify(copy.settings[name]));
    localStorage.removeItem(scopedKey('fitspace-cloud-dirty-v1'));
    rememberRevision(etag);
    location.reload();
  });
  if(localStorage.getItem(rollbackKey)) add(t.accountUndo,()=>{
    if(!confirm(t.accountUndoConfirm)) return;
    const previous=local(rollbackKey);
    applyCopy(JSON.stringify(previous.workouts),JSON.stringify(previous.nutrition));
    for(const [field,key] of [['profile',scopedKey('fitspace-onboarding-v1')],['language','fitspace-language'],['theme','fitspace-theme']]) {
      if(!Object.hasOwn(previous,field))continue;
      if(previous[field]===null)localStorage.removeItem(key);
      else localStorage.setItem(key,JSON.stringify(previous[field]));
    }
    localStorage.removeItem(revisionKey);
    localStorage.setItem(syncStatusKey,'conflict');
    localStorage.removeItem(rollbackKey);
    location.reload();
  });
  if(state.scope) {
    const vi=lang==='vi';
    root.append(element('p',state.emailVerified?(vi?'Email đã xác minh':'Email verified'):(vi?'Email chưa xác minh':'Email not verified')));
    if(!state.emailVerified) add(vi?'Gửi email xác minh':'Send verification email',async()=>{
      if(!(await authRequest('verify')).ok) throw Error();
      status.textContent=vi?'Kiểm tra hộp thư rồi tải lại trang.':'Check your inbox, then reload.';
    });
    if(state.firestore) {
      const deletion=document.createElement('form');
      const label=element('label',vi?'Mật khẩu hiện tại':'Current password');
      const password=document.createElement('input');
      password.type='password';password.required=true;password.autocomplete='current-password';
      password.maxLength=128;label.append(password);
      const submit=element('button',vi?'Xóa tài khoản và dữ liệu':'Delete account and data');
      deletion.append(label,submit);root.append(deletion);
      deletion.onsubmit=async event=>{
        event.preventDefault();
        if(!confirm(vi?'Xóa vĩnh viễn tài khoản và dữ liệu FITSPACE?':'Permanently delete your FITSPACE account and data?'))return;
        submit.disabled=true;
        try {
          const response=await fetch('/api/account/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:password.value})});
          if(response.status===409 && (await response.json()).error==='cancel_subscription_first') {
            status.textContent=vi?'Hãy hủy gói trong mục Thành viên. Bạn có thể xóa tài khoản sau khi gói kết thúc.':'Cancel the subscription in Membership. Account deletion is available after it ends.';
            submit.disabled=false;
            return;
          }
          if(!response.ok) throw Error();
          for(const key of Object.keys(localStorage)) if(key.endsWith(':account:'+state.scope)) localStorage.removeItem(key);
          const cleanup=indexedDB.deleteDatabase(scopedKey('fitspace-meal-photos'));
          cleanup.onsuccess=cleanup.onerror=cleanup.onblocked=()=>{setScope(null);location.reload();};
        } catch {status.textContent=t.accountError;submit.disabled=false;}
      };
    }
    add(t.signOut,async()=>{
      const response=await authRequest('logout');
      if(!response.ok) throw Error();
      setScope(null);location.reload();
    });
    return;
  }
}
