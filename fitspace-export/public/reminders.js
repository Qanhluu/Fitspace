import {normalizeReminders,reminderClock,reminderPlan,mostRecentMissed,categories} from './reminder-plan.js';

const labels={
  en:{
    title:'Workout reminders',enabled:'Turn on habit reminders',browser:'Enable browser notifications',turnOff:'Turn off browser notifications',
    cap:'Up to two reminders per day, at least three hours apart. Browser delivery requires FITSPACE to be open.',
    denied:'Browser notifications are blocked. Change permission in your browser settings. In-app reminders are still available.',
    unsupported:'Browser notifications are unavailable here. You can still use in-app reminders.',
    granted:'Browser permission granted',default:'Browser permission not granted',timezone:'Time zone (IANA name)',badZone:'Enter a time zone such as Asia/Ho_Chi_Minh.',
    planned:'Planned workout',unfinished:'Unfinished workout',weekly:'Weekly recap',custom:'Personal reminder',days:'Workout reminder days',
    time:'Workout reminder time',weeklyDay:'Weekly recap day',weeklyTime:'Weekly recap time',quietStart:'Quiet hours start',quietEnd:'Quiet hours end',
    customDays:'Personal reminder days',customTime:'Personal reminder time',customText:'Personal reminder text',save:'Save preferences',
    saved:'Reminder preferences saved.',plannedBody:'You have a workout planned today.',unfinishedBody:'Your workout draft is saved. Resume when it suits you.',
    weeklyBody:'Your recap is ready.',open:'Open',dismiss:'Dismiss',missed:'Want to move a planned session?',reschedule:'Move session',short:'Try a shorter workout',
    when:'New date for this occurrence',later:'Not now',analytics:'Share reminder metrics',metricInfo:'Shares limited counts with FITSPACE when signed in. Reminder text and workout details stay on this device.',
    metrics:'Reminder activity on this device',views:'settings opened',optins:'enabled',optouts:'turned off',delivered:'delivered',converted:'workouts after a reminder',
    moveSaved:'Workout moved.',invalidMove:'Choose a valid date within the next 14 days.',weeknames:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  },
  vi:{
    title:'Nhắc lịch tập',enabled:'Bật lời nhắc thói quen',browser:'Bật thông báo trình duyệt',turnOff:'Tắt thông báo trình duyệt',
    cap:'Tối đa hai lời nhắc mỗi ngày, cách nhau ít nhất ba giờ. FITSPACE cần được mở để gửi thông báo trình duyệt.',
    denied:'Thông báo đang bị chặn. Bạn có thể đổi quyền trong trình duyệt. Lời nhắc trong app vẫn dùng được.',
    unsupported:'Thiết bị này chưa hỗ trợ thông báo trình duyệt. Bạn vẫn có thể dùng lời nhắc trong app.',
    granted:'Đã cấp quyền thông báo trình duyệt',default:'Chưa cấp quyền thông báo trình duyệt',timezone:'Múi giờ (tên IANA)',badZone:'Nhập múi giờ như Asia/Ho_Chi_Minh.',
    planned:'Buổi tập theo lịch',unfinished:'Buổi tập đang dở',weekly:'Tổng kết tuần',custom:'Lời nhắc cá nhân',days:'Ngày nhắc tập',
    time:'Giờ nhắc tập',weeklyDay:'Ngày tổng kết tuần',weeklyTime:'Giờ tổng kết tuần',quietStart:'Bắt đầu giờ yên lặng',quietEnd:'Kết thúc giờ yên lặng',
    customDays:'Ngày nhắc cá nhân',customTime:'Giờ nhắc cá nhân',customText:'Nội dung nhắc cá nhân',save:'Lưu tùy chọn',
    saved:'Đã lưu tùy chọn nhắc lịch.',plannedBody:'Hôm nay có một buổi tập trong lịch của bạn.',unfinishedBody:'Buổi tập nháp đã được lưu. Tiếp tục khi thuận tiện.',
    weeklyBody:'Tổng kết đã sẵn sàng.',open:'Mở',dismiss:'Bỏ qua',missed:'Bạn muốn dời một buổi tập đã lên lịch?',reschedule:'Dời buổi tập',short:'Thử buổi tập ngắn hơn',
    when:'Ngày mới cho buổi này',later:'Để sau',analytics:'Chia sẻ số liệu lời nhắc',metricInfo:'Khi đăng nhập, FITSPACE nhận số đếm có giới hạn. Nội dung nhắc và chi tiết buổi tập được giữ trên thiết bị.',
    metrics:'Hoạt động nhắc lịch trên thiết bị',views:'lần mở cài đặt',optins:'lần bật',optouts:'lần tắt',delivered:'lời nhắc đã gửi',converted:'buổi tập sau lời nhắc',
    moveSaved:'Đã dời buổi tập.',invalidMove:'Chọn ngày hợp lệ trong 14 ngày tới.',weeknames:['CN','T2','T3','T4','T5','T6','T7'],
  },
};
const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hour=3600000;

export const reminderTitle=lang=>(labels[lang]??labels.en).title;

export function createReminders({key,getData,lang,modal,rerender,openReminder,changePlan,authenticated}) {
  const storageKey=key('fitspace-reminders-v1');
  const tagPrefix='fitspace-reminder:';
  let timer,locked=false;
  const read=()=>{
    try{return JSON.parse(localStorage.getItem(storageKey))??{};}catch{return {};}
  };
  const write=data=>localStorage.setItem(storageKey,JSON.stringify(data));
  const strings=()=>labels[lang()]??labels.en;
  const supports=()=>Boolean(window.Notification&&navigator.serviceWorker&&window.isSecureContext);
  const permission=()=>supports()?Notification.permission:'unsupported';
  const sendMetrics=(state,event)=>{
    state.metrics={...state.metrics,[event]:(state.metrics?.[event]??0)+1};
    if(!state.prefs?.analytics||!authenticated())return;
    const body=JSON.stringify({event});
    fetch('/api/reminder-metrics',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{});
  };
  const details=()=>({...getData(),settings:normalizeReminders(read().prefs)});
  const hidden=()=>document.visibilityState!=='visible';
  const title=kind=>strings()[kind];
  function showBanner() {
    const banner=document.querySelector('#fitspace-reminder-banner');
    if(!banner)return;
    const state=read(),item=state.banner,prefs=normalizeReminders(state.prefs);
    banner.replaceChildren();
    if(!prefs.enabled||!item||!prefs.categories[item.kind]||Date.now()-item.at>24*hour||
      !reminderPlan({...getData(),settings:prefs}).some(entry=>entry.id===item.id))return;
    const t=strings(),heading=document.createElement('strong'),body=document.createElement('p');
    heading.textContent=t[item.kind];body.textContent=item.kind==='custom'?item.text:t[item.kind+'Body'];
    const open=document.createElement('button'),dismiss=document.createElement('button');
    open.type=dismiss.type='button';open.textContent=t.open;dismiss.textContent=t.dismiss;
    open.onclick=()=>activate(item);
    dismiss.onclick=()=>{const latest=read();delete latest.banner;write(latest);showBanner();};
    banner.append(heading,body,open,dismiss);
  }
  // A click is eligible for attribution only if this device actually delivered that reminder.
  function activate(item) {
    const state=read(),current=state.delivered?.find(delivery=>delivery.id===item.id),now=Date.now();
    if(!state.prefs?.enabled||!state.prefs.categories?.[item.kind]||!current||now-current.sentAt>24*hour)return;
    if(item.routineId&&['planned','unfinished'].includes(item.kind))state.attribution={id:item.id,routineId:item.routineId,at:now};
    delete state.banner;write(state);showBanner();
    openReminder(item.kind,item.routineId,item);
  }
  async function closeBrowserReminders() {
    if(!supports())return;
    const registration=await navigator.serviceWorker.getRegistration().catch(()=>null);
    const notifications=await registration?.getNotifications?.().catch(()=>[])??[];
    for(const notification of notifications)if(notification.tag.startsWith(tagPrefix))notification.close();
  }
  async function evaluate() {
    const now=Date.now(),state=read(),prefs=normalizeReminders(state.prefs);
    if(!prefs.enabled){showBanner();return;}
    const clock=reminderClock(now,prefs.timezone);
    const delivered=(state.delivered??[]).filter(item=>now-item.sentAt<8*24*hour);
    const quiet=prefs.quietStart!==prefs.quietEnd&&(prefs.quietStart<prefs.quietEnd?
      clock.time>=prefs.quietStart&&clock.time<prefs.quietEnd:clock.time>=prefs.quietStart||clock.time<prefs.quietEnd);
    if(quiet||delivered.filter(item=>reminderClock(item.sentAt,prefs.timezone).day===clock.day).length>=2||
      delivered.some(item=>now-item.sentAt<3*hour)){showBanner();return;}
    const item=reminderPlan({...getData(),settings:prefs,now}).find(item=>item.at<=now&&now-item.at<2*hour&&!delivered.some(previous=>previous.id===item.id));
    if(!item){showBanner();return;}
    const browser=prefs.browser&&permission()==='granted';
    if(hidden()&&!browser)return;
    let displayed=false;
    if(browser) {
      const registration=await navigator.serviceWorker.getRegistration().catch(()=>null);
      if(registration?.active) {
        try {
          await registration.showNotification('FITSPACE',{
            body:title(item.kind),tag:tagPrefix+item.kind,renotify:false,
            data:{fitspaceReminder:true,id:item.id},
            icon:'./icon-192.png',
          });
          displayed=true;
        } catch {}
      }
    }
    if(!displayed&&hidden())return;
    const current=read();
    if(!current.prefs?.enabled||!current.prefs.categories?.[item.kind]) {
      if(displayed)void closeBrowserReminders();
      return;
    }
    current.delivered=[...(current.delivered??[]).filter(row=>now-row.sentAt<8*24*hour),{...item,sentAt:now}];
    current.banner=item;
    sendMetrics(current,'delivered');write(current);showBanner();
  }
  function refresh() {
    clearTimeout(timer);
    if(locked)return;
    locked=true;
    const run=navigator.locks?.request?navigator.locks.request(storageKey,{ifAvailable:true},lock=>lock?evaluate():undefined):evaluate();
    Promise.resolve(run).catch(()=>{}).finally(()=>{locked=false;timer=setTimeout(refresh,30000);});
  }
  function complete(session) {
    void closeBrowserReminders();
    const state=read(),a=state.attribution;
    if(!a||String(a.routineId)!==String(session.routineId??session.id)||Date.now()-a.at>24*hour)return;
    delete state.attribution;
    sendMetrics(state,'converted');write(state);
  }
  function mountOptions(host) {
    if(!host)return;
    const t=strings(),state=read(),prefs=normalizeReminders(state.prefs);
    const dayChoices=(name,selected)=>t.weeknames.map((label,day)=>`<label class="check"><input type="checkbox" name="${name}" value="${day}" ${selected.includes(day)?'checked':''}>${label}</label>`).join('');
    const time=(name)=>`<label>${t[name]}<input type="time" name="${name}" required value="${prefs[name]}"></label>`;
    host.innerHTML=`<h2>${t.title}</h2><p>${t.cap}</p><form class="nutrition-form">
      <label class="check"><input type="checkbox" name="enabled" ${prefs.enabled?'checked':''}>${t.enabled}</label>
      <label>${t.timezone}<input name="timezone" value="${safe(prefs.timezone)}" required maxlength="80"></label>
      <fieldset><legend>${t.days}</legend><div class="reminder-days">${dayChoices('days',prefs.days)}</div></fieldset>
      <div class="nutrition-grid">${time('time')}${time('quietStart')}${time('quietEnd')}</div>
      <div class="reminder-days">${categories.map(kind=>`<label class="check"><input type="checkbox" name="category" value="${kind}" ${prefs.categories[kind]?'checked':''}>${t[kind]}</label>`).join('')}</div>
      <div class="nutrition-grid"><label>${t.weeklyDay}<select name="weeklyDay">${t.weeknames.map((label,day)=>`<option value="${day}" ${prefs.weeklyDay===day?'selected':''}>${label}</option>`).join('')}</select></label>${time('weeklyTime')}${time('customTime')}</div>
      <fieldset><legend>${t.customDays}</legend><div class="reminder-days">${dayChoices('customDays',prefs.customDays)}</div></fieldset>
      <label>${t.customText}<input name="customText" maxlength="120" value="${safe(prefs.customText)}"></label>
      <label class="check"><input type="checkbox" name="analytics" ${prefs.analytics?'checked':''}>${t.analytics}</label><small>${t.metricInfo}</small>
      <button type="submit" class="accent">${t.save}</button></form>
      <button type="button" data-browser-reminders>${prefs.browser?t.turnOff:t.browser}</button>
      <p data-permission role="status">${t[permission()]}</p><p data-reminder-save role="status"></p>
      <details><summary>${t.metrics}</summary><ul>${Object.entries({opened:'views',opt_in:'optins',opt_out:'optouts',delivered:'delivered',converted:'converted'}).map(([event,label])=>`<li>${Number(state.metrics?.[event])||0} ${t[label]}</li>`).join('')}</ul></details>`;
    const control=host.querySelector('[data-browser-reminders]'),status=host.querySelector('[data-permission]');
    control.disabled=['denied','unsupported'].includes(permission())&&!prefs.browser;
    control.onclick=async()=>{
      const latest=read();
      const current=normalizeReminders(latest.prefs);
      if(current.browser) {
        latest.prefs={...current,browser:false};write(latest);void closeBrowserReminders();
      } else if(supports()) {
        try {
          if(await Notification.requestPermission()==='granted'){
            const fresh=read();fresh.prefs={...normalizeReminders(fresh.prefs),browser:true};write(fresh);
          }
        } catch {}
      }
      control.textContent=read().prefs?.browser?t.turnOff:t.browser;
      status.textContent=t[permission()];
      control.disabled=['denied','unsupported'].includes(permission())&&!read().prefs?.browser;
      refresh();
    };
    host.querySelector('form').onsubmit=event=>{
      event.preventDefault();
      const fields=new FormData(event.currentTarget),zone=String(fields.get('timezone')).trim();
      const message=host.querySelector('[data-reminder-save]');
      try{if(!zone)throw Error();new Intl.DateTimeFormat('en',{timeZone:zone}).format(0);}
      catch{message.textContent=t.badZone;return;}
      const old=read(),previous=normalizeReminders(old.prefs),enabled=fields.has('enabled');
      old.prefs=normalizeReminders({...previous,enabled,analytics:fields.has('analytics'),timezone:zone,
        ...Object.fromEntries(['time','weeklyTime','customTime','quietStart','quietEnd','customText'].map(name=>[name,fields.get(name)])),
        days:fields.getAll('days').map(Number),customDays:fields.getAll('customDays').map(Number),weeklyDay:Number(fields.get('weeklyDay')),
        categories:Object.fromEntries(categories.map(name=>[name,fields.getAll('category').includes(name)])),
      });
      if(enabled&&!previous.enabled)old.prefs.enabledAt=Date.now();
      if(old.prefs.analytics&&!previous.analytics)sendMetrics(old,'exposure');
      if(previous.enabled!==enabled)sendMetrics(old,enabled?'opt_in':'opt_out');
      delete old.banner;
      if(!enabled || !old.prefs.categories.planned&&!old.prefs.categories.unfinished)delete old.attribution;
      write(old);void closeBrowserReminders();refresh();
      message.textContent=t.saved;showBanner();
    };
  }
  function mountMissed(host) {
    if(!host)return;
    const state=read(),result=mostRecentMissed(details());
    if(!result||getData().active||state.dismissed===result.from+':'+result.routineId)return;
    const t=strings(),routine=getData().routines.find(row=>row.id===result.routineId);
    if(!routine)return;
    host.innerHTML=`<aside class="set-card"><strong>${t.missed}</strong><p>${safe(routine.names?.[lang()]??routine.name)} · ${result.from}</p><div class="session-actions"><button type="button" data-move>${t.reschedule}</button><button type="button" data-short>${t.short}</button><button type="button" data-later>${t.later}</button></div></aside>`;
    host.querySelector('[data-short]').onclick=()=>openReminder('short',routine.id);
    host.querySelector('[data-later]').onclick=()=>{
      const latest=read();latest.dismissed=result.from+':'+result.routineId;write(latest);host.replaceChildren();
    };
    host.querySelector('[data-move]').onclick=()=>{
      const max=new Date(Date.parse(result.today)+14*24*hour).toISOString().slice(0,10);
      modal(t.reschedule,`<form id="move-planned-workout"><label>${t.when}<input required name="day" type="date" min="${result.today}" max="${max}" value="${result.today}"></label><button class="accent">${t.reschedule}</button><p role="status"></p></form>`);
      const form=document.querySelector('#move-planned-workout');
      form.onsubmit=event=>{
        event.preventDefault();
        const day=new FormData(form).get('day');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<result.today||day>max){form.querySelector('p').textContent=t.invalidMove;return;}
        changePlan({routineId:routine.id,from:result.from,to:day});
        form.closest('dialog')?.close();void closeBrowserReminders();refresh();rerender();
      };
    };
  }
  function noteSettingsOpen() {
    const state=read();sendMetrics(state,'opened');write(state);
  }
  window.addEventListener('storage',event=>{
    if(event.key!==storageKey)return;
    showBanner();refresh();
  });
  document.addEventListener('visibilitychange',refresh);
  navigator.serviceWorker?.addEventListener('message',event=>{
    const id=event.data?.fitspaceReminder;
    if(typeof id!=='string'||id.length>180)return;
    const item=read().delivered?.find(row=>row.id===id);
    if(item)activate(item);
  });
  function resumeLink(id) {
    if(typeof id!=='string'||id.length>180)return;
    const item=read().delivered?.find(row=>row.id===id);
    if(item)activate(item);
  }
  return {refresh,showBanner,mountOptions,mountMissed,complete,noteSettingsOpen,resumeLink};
}
