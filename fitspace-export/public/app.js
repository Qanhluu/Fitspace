import {createReminders,reminderTitle} from './reminders.js';
import {plannedRoutinesForDay} from './reminder-plan.js';
import {routineSharingUI} from './routine-sharing.js';
import {achievementProgress,badges,shareAchievement} from './achievements.js';
import {scopedKey,currentScope} from './storage-scope.js';
import {mountAccount,resumePendingAccountSync,scheduleAccountSync} from './account.js';
import {quickWorkout,weeklyImprovements,adaptRoutine} from './daily-features.js';
import {mountNutrition,nutritionText,mealPortionFields,readProgressBodyData,saveProgressBodyEntry} from './nutrition.js';
import {filterProgressSessions,trainingMetrics,muscleSetBalance,exerciseProgressSeries,personalRecordEvents,durationSeries,bodySeries,sessionDate} from './progress-analytics.js';
import {latestExercise,recommendProgression,defaultProgressionConfig,weeklyMuscleSets,muscleBuckets} from './training-progress.js';
import {readHistoryBackup,mergeHistory} from './history-backup.js';
import {gymVisualMedia} from './exercise-media.js';
import {en,vi} from './i18n.js';
import {exercises,presets,pplUlPresets} from './exercises.js';
import {createCustomExercise,supportedEquipment,supportedGroups,supportedMuscles,movementPatternKeys,matchesExerciseFilters,normalizeExerciseSearch} from './exercise-library.js';
import {generateAdaptiveWorkout,estimateAdaptiveDuration} from './adaptive-workout.js';
import {muscleMap} from './viewer.js';
import {motionProfiles,move} from './movement.js';
import {weekCalendar,weeklyTrainingSummary,nextScheduledWorkout,missedScheduledWorkouts,recentPersonalRecords,recoveryEntryForToday} from './today-dashboard.js';
import {recommendSplit,recommendationReason,buildStarterRoutines,readRoutineImport} from './onboarding.js';
import {createActiveWorkout,latestComparableExercise,setKind,validateCompletedSet,reorderExercise,addExerciseToSession,completeWorkoutSession,analyzeWorkout,sessionDurationSeconds} from './workout-session.js';

const helpTitle=lang=>lang==='vi'?'Trợ giúp và hỗ trợ':'Help & Support';
const membershipLabel=lang=>lang==='vi'?'So sánh Free và Pro':'Free vs Pro';
function mountFeature(load,name,host,...args) {
  const language=lang;
  if(!host)return;
  const loading=document.createElement('p');loading.setAttribute('role','status');
  loading.textContent=language==='vi'?'Đang tải…':'Loading…';
  host.replaceChildren(loading);
  load().then(module=>{
    if(host.isConnected&&host.firstChild===loading)module[name](host,...args);
  }).catch(()=>{
    if(host.isConnected&&host.firstChild===loading)loading.textContent=language==='vi'?'Chưa mở được tính năng. Thử lại khi có mạng.':'Could not open this feature. Try again online.';
  });
}
const mountHelp=(host,...args)=>mountFeature(()=>import('./help.js'),'mountHelp',host,...args);
const mountMembership=(host,...args)=>mountFeature(()=>import('./membership.js'),'mountMembership',host,...args);
const mountWrapped=(host,...args)=>mountFeature(()=>import('./wrapped.js'),'mountWrapped',host,...args);
const $ = selector => document.querySelector(selector);
function read(key,fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
const browserLanguage=navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
const preferredLanguage=read('fitspace-language',browserLanguage);
let lang=['en','vi'].includes(preferredLanguage) ? preferredLanguage : browserLanguage;
const preferredTheme=read('fitspace-theme','dark');
let theme=['light','dark'].includes(preferredTheme)?preferredTheme:'dark';
const dict = {en:{...en,nutrition:nutritionText.en.nutrition},vi:{...vi,nutrition:nutritionText.vi.nutrition}};
const t = key => dict[lang][key] ?? key;
const loadModeLabel=mode=>t(mode==='band'?'bandLoadLabel':mode==='bodyweight'?'bodyweightLoadLabel':mode==='assistance'?'assistanceAmount':'weight');
const workoutStorageKey=scopedKey('fitspace-data');
const onboardingStorageKey=scopedKey('fitspace-onboarding-v1');
let onboardingPreferences=read(onboardingStorageKey,null);
const data = read(workoutStorageKey,{routines:pplUlPresets,history:[],active:null,rest:90,deadline:0});
const matchesDefault = (routine, original) => original && !routine.targets && !Object.hasOwn(routine,'name')
  && routine.day===original.day && JSON.stringify(routine.ids)===JSON.stringify(original.ids)
  && routine.names?.en===original.names.en && routine.names?.vi===original.names.vi;
data.routines = data.routines.map(routine=>matchesDefault(routine,presets.find(p=>p.id===routine.id))
  ? pplUlPresets.find(p=>p.id===routine.id) : routine);
let reminders;
const store = () => {localStorage.setItem(workoutStorageKey,JSON.stringify(data)); if(!data.active)scheduleAccountSync();reminders?.refresh();};
if(localStorage.getItem(workoutStorageKey)&&JSON.stringify(data)!==localStorage.getItem(workoutStorageKey))store();
if(data.active&&!data.active.startedAt) {data.active.startedAt=Date.now();store();}
const safe = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const allExercises=()=>[...exercises,...(data.customExercises??[])];
const exercise = id => allExercises().find(item=>item.id===id);
const exerciseName = id => safe(exercise(id)?.[lang]?.[0]??'');
const normalize=normalizeExerciseSearch;
const name = routine => routine.names?.[lang] ?? routine.name;
const progressionConfig=()=>({
  ...defaultProgressionConfig,...data.progressionConfig,
  increments:{...defaultProgressionConfig.increments,...data.progressionConfig?.increments},
});
const progressionKey=(routineId,id)=>`${routineId}|${id}`;
function normalizedTarget(routine,id) {
  const item=exercise(id),source=routine.targets?.[id]??{},timed=(source.measure??item?.measure)==='seconds';
  return {sets:source.sets??3,min:source.min??(timed?20:8),max:source.max??(timed?60:12),rpe:source.rpe??8,
    rest:source.rest??data.rest,perSide:Boolean(source.perSide),...source,
    equipment:item?.equipment??source.equipment,measure:source.measure??item?.measure??'reps',
    loadMode:source.loadMode??item?.loadMode??'external'};
}
function progressionText(rec) {
  return t(rec.reasonKey).replaceAll('{sessions}',String(rec.requiredSessions))
    .replaceAll('{maxRpe}',String(Math.min(rec.targetRpe??progressionConfig().maxRpe,progressionConfig().maxRpe)))
    .replaceAll('{timeStep}',String(progressionConfig().timeStep));
}
function previousProgressionText(rec) {
  const previous=rec.previousPerformance;if(!previous) return t('noPreviousPerformance');
  const date=previous.date?fmtDate(parseDate(previous.date),{dateStyle:'medium'}):t('recentWorkout');
  const load=previous.weight===null?loadModeLabel(rec.loadMode):rec.loadMode==='assistance'?`${num(previous.weight)} kg ${t('assistanceAmount')}`:`${num(previous.weight)} kg`;
  const effort=previous.rpe.every(Number.isFinite)?` · RPE ${num(previous.rpe.reduce((sum,value)=>sum+value,0)/previous.rpe.length,1)}`:
    previous.rir.every(Number.isFinite)?` · RIR ${num(previous.rir.reduce((sum,value)=>sum+value,0)/previous.rir.length,1)}`:'';
  return `${date} · ${load} × ${previous.reps.join(' / ')}${rec.measure==='seconds'?` ${t('seconds')}`:''}${effort}`;
}
function progressionCard(routine,id,rec,{compact=false}={}) {
  if(!rec||rec.status==='insufficient'||!rec.previousPerformance) return '';
  const key=progressionKey(routine.id,id);
  if(data.dismissedRecommendations?.[key]===rec.signature) return '';
  const accepted=data.pendingProgressions?.[key]?.signature===rec.signature||data.active?.acceptedProgressions?.[key]===rec.signature;
  const load=rec.suggestedWeight===null?loadModeLabel(rec.loadMode):rec.loadMode==='assistance'
    ?`${num(rec.suggestedWeight)} kg ${t('assistanceAmount')}`:`${num(rec.suggestedWeight)} kg`;
  const reps=rec.suggestedReps.map(num).join(' / ')+(rec.measure==='seconds'?` ${t('seconds')}`:'');
  const statusKey=rec.status==='increase'&&rec.loadMode==='assistance'?'progressionStatus_assistance':'progressionStatus_'+rec.status;
  return `<aside class="progression-card ${compact?'compact':''} progression-${safe(rec.status)}" data-progression="${safe(key)}">
    <div class="progression-card-heading"><strong>${t('progressionTitle')}</strong>${helpControl('progression')}<span>${t(statusKey)}</span></div>
    <p><strong>${t('suggestedWeight')}:</strong> ${load} <span>·</span> <strong>${t(rec.measure==='seconds'?'suggestedDuration':'suggestedReps')}:</strong> ${reps}</p>
    <p>${progressionText(rec)}</p><small>${t('previousWorkout')} · ${previousProgressionText(rec)}</small>
    <div class="progression-actions">${btn(accepted?'progressionAccepted':'progressionAccept','progressionAccept:'+routine.id+':'+id,accepted?'outline':'accent')}${btn('progressionEdit','progressionEdit:'+routine.id+':'+id,'outline')}${btn('progressionDismiss','progressionDismiss:'+routine.id+':'+id,'outline')}</div>
  </aside>`;
}
function progressionCandidates(routines=data.routines,limit=3) {
  const seen=new Set(),items=[];
  for(const routine of routines) for(const id of routine.ids??[]) {
    if(seen.has(id)||!exercise(id)) continue;
    seen.add(id);
    const target=normalizedTarget(routine,id),rec=recommendProgression(data.history,id,target,exercise(id),progressionConfig());
    if(rec.status!=='insufficient'&&rec.previousPerformance&&data.dismissedRecommendations?.[progressionKey(routine.id,id)]!==rec.signature) items.push({routine,id,rec});
  }
  return items.slice(0,limit);
}
function applyProgressionToSession(session,id,rec,override={}) {
  const key=progressionKey(session.routineId??session.id,id),values=override.reps??rec.suggestedReps;
  const pending=session.sets?.[id]?.filter(set=>!set.completed&&setKind(set)==='working')??[];
  pending.forEach((set,index)=>{
    set.reps=String(values[Math.min(index,values.length-1)]??session.targets[id].min);
    const weight=override.weight??rec.suggestedWeight;
    if(weight!==null&&weight!==undefined) set.weight=String(weight);
  });
  session.acceptedProgressions??={};session.acceptedProgressions[key]=rec.signature;
  return session;
}
function progressionFor(routineId,id) {
  const routine=data.active?.routineId===routineId?data.active:data.routines.find(item=>item.id===routineId);
  if(!routine||!routine.ids.includes(id)) return null;
  return {routine,target:normalizedTarget(routine,id),item:exercise(id),recommendation:recommendProgression(data.history,id,normalizedTarget(routine,id),exercise(id),progressionConfig())};
}
function acceptProgression(routineId,id,override={}) {
  const found=progressionFor(routineId,id);if(!found||found.recommendation.status==='insufficient') return;
  const key=progressionKey(routineId,id),rec=found.recommendation;
  delete data.dismissedRecommendations?.[key];
  if(data.active?.routineId===routineId) {
    applyProgressionToSession(data.active,id,rec,override);store();render();flash('progressionAcceptedToast');return;
  }
  data.pendingProgressions??={};
  data.pendingProgressions[key]={signature:rec.signature,weight:override.weight??rec.suggestedWeight,reps:override.reps??rec.suggestedReps};
  store();render();flash('progressionQueued');
}
function editProgression(routineId,id) {
  const found=progressionFor(routineId,id);if(!found||found.recommendation.status==='insufficient') return;
  const {target,item,recommendation:rec}=found,weightField=rec.suggestedWeight===null?'':`<label>${t('suggestedWeight')} (${rec.loadMode==='assistance'?t('assistanceAmount'):'kg'})<input type="number" name="weight" min="0" max="9999" step="0.01" value="${safe(rec.suggestedWeight)}"></label>`;
  modal(t('editProgression'),`<form id="progression-edit" data-routine="${safe(routineId)}" data-exercise="${safe(id)}" data-signature="${safe(rec.signature)}" data-default-weight="${safe(rec.suggestedWeight??'')}">
    ${weightField}<label>${t(rec.measure==='seconds'?'suggestedDuration':'suggestedReps')} · ${t('progressionSetValues')}<input name="reps" required value="${safe(rec.suggestedReps.join(', '))}" inputmode="numeric"></label>
    <small>${t('progressionDisclaimer')}</small><button class="accent" type="submit">${t('save')}</button></form>`);
}
function renderProgressionSettings() {
  const config=progressionConfig();
  return `<section class="set-card"><h2>${t('progressionSettings')}</h2><p>${t('progressionDisclaimer')}</p><form id="progression-config" class="progression-config-form">
    <label>${t('sessionsToProgress')}<input type="number" name="sessionsToProgress" min="2" max="4" step="1" value="${config.sessionsToProgress}" required></label>
    <label>${t('maxRpe')}<input type="number" name="maxRpe" min="5" max="10" step="0.5" value="${config.maxRpe}" required></label>
    ${['barbell','dumbbell','kettlebell','machine','cable'].map(equipment=>`<label>${t(equipment)} · kg<input type="number" name="increment:${equipment}" min="0.1" max="25" step="0.01" value="${config.increments[equipment]}" required></label>`).join('')}
    <button class="outline" type="submit">${t('save')}</button></form></section>`;
}
const panel = $('#modal');
const routes = ['workouts','exercises','progress','nutrition','profile'];
const validRoute=route=>route==='help'||routes.includes(route);
let tab = validRoute(location.hash.slice(1)) ? location.hash.slice(1) : 'workouts';
let installPrompt, stopAnimation, audio, toastTimeout, adaptiveState=null;
let offlineReady=false,sessionOpen=false,quickEquipment='gym';
let onboardingOpen=false,onboardingStep=1,onboardingEdit=false,onboardingDraft=null;
const filters = {query:'',muscles:[],equipment:[],difficulty:[]};
let libraryView='front';
let progressRange='30',progressExerciseId='',progressExerciseMetric='load',progressBodyMetric='weight';
const icons = {
 nutrition:'M5 3v6m3-6v6M2 3v6a3 3 0 0 0 6 0m-3 3v9m12-18c-3 3-4 6-4 10h5m0-10v18',
 recovery:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z',
 workouts:'M6 5v14m12-14v14M3 8v8m18-8v8M6 12h12',
 exercises:'M5 4h5l2 2 2-2h5v15h-5l-2 2-2-2H5zM12 6v15',
 progress:'M4 19V5m0 14h16M8 15l4-5 3 2 5-6',
 profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a8 6 0 0 1 16 0v2',
 install:'M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4',
 plus:'M12 5v14M5 12h14', play:'m9 5 11 7-11 7z', timer:'M9 3h6m-3 5v5l3 2m5-2a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
 calendar:'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16', search:'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm5 11 5 5',
 volume:'M4 19h16M7 15v-4m5 4V7m5 8V4', flame:'M12 3c1 5 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 4-7 0 3 1 4 2 4 2-3 1-6 1-9z'
};
const icon = key => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key] ?? icons.workouts}"/></svg>`;
const logo = '<span class="logo-mark" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24"><path fill="currentColor" d="m4 19 7-14h11l-2 4h-7l-1 2h6l-2 4h-6l-2 4z"/></svg></span><strong>FIT<span>SPACE</span></strong>';
const btn = (label, action, cls='', glyph='') => `<button type="button" class="${cls}" data-action="${action}">${glyph ? icon(glyph) : ''}${t(label)}</button>`;
const switcher = () => `<div class="languages" role="group" aria-label="${t('language')}">${['en','vi'].map(code=>`<button type="button" data-lang="${code}" aria-pressed="${lang===code}">${code.toUpperCase()}</button>`).join('')}</div>`;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const localDate = date => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const parseDate = day => new Date(day+'T12:00:00');
const fmtDate = (date,options) => new Intl.DateTimeFormat(lang,options).format(date);
const num = number => new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(number);
const days = ['2024-01-07','2024-01-08','2024-01-09','2024-01-10','2024-01-11','2024-01-12','2024-01-13'];
const weekday = (day, length='long') => fmtDate(parseDate(days[day]),{weekday:length});
const weekDays = [1,2,3,4,5,6,0];
const routeLabel = route => ({workouts:'today',exercises:'train'})[route] ?? route;
function applyTheme() {
  document.documentElement.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='light'?'#F4F6F7':'#101214');
}
const setVolume = set => Number(set.weight)*Number(set.reps);
const volume = session => Object.entries(session.sets).reduce((total,[id,sets])=>
  total+sets.reduce((sum,set)=>sum+setVolume(set),0)*(session.targets?.[id]?.perSide ? 2 : 1),0);
function stats() {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate()-((today.getDay()+6)%7));
  const sessions = data.history.filter(item=>item.date>=localDate(monday) && item.date<=localDate(today));
  const loggedDays = new Set(data.history.map(item=>item.date));
  const cursor = new Date(today);
  if (!loggedDays.has(localDate(cursor))) cursor.setDate(cursor.getDate()-1);
  let streak = 0;
  while(loggedDays.has(localDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate()-1);
  }
  const priorStart=new Date(monday);priorStart.setDate(monday.getDate()-7);
  const priorEnd=new Date(today);priorEnd.setDate(today.getDate()-7);
  const prior=data.history.filter(item=>item.date>=localDate(priorStart) && item.date<=localDate(priorEnd));
  return {streak,sessions,prior,total:sessions.reduce((sum,item)=>sum+volume(item),0)};
}
function navigation() {
  return routes.map(route=>`<a href="#${route}" ${route===tab?'aria-current="page"':''} aria-label="${t(routeLabel(route))}">${icon(route)}<span>${t(routeLabel(route))}</span></a>`).join('');
}
function render() {
  document.documentElement.lang=lang;
  applyTheme();
  $('#rail').innerHTML=`<a class="brand" href="#workouts">${logo}</a><nav>${navigation()}</nav><div class="rail-bottom"><span class="mini-logo">${icon('workouts')}</span><div><strong>FITSPACE</strong><small>${offlineReady ? t('offline') : t('profile')}</small></div></div>`;
  $('#tabs').innerHTML=navigation();
  $('#header').innerHTML=`<a href="#workouts" class="brand mobile-brand">${logo}</a><span class="breadcrumb">${tab==='help'?helpTitle(lang):t(routeLabel(tab))}</span><div class="header-actions"><a class="outline header-help" href="#help">${lang==='vi'?'Trợ giúp':'Help'}</a>${switcher()}${standalone()?'':btn('install','install','install-button','install')}</div>`;
  const main=$('#main');
  main.onchange=main.onclick=main.onsubmit=null;
  if(tab==='help')mountHelp(main,{lang,navigate,demo:helpPreview});
  else if(tab==='nutrition') mountNutrition(main,lang);
  else main.innerHTML=({workouts:renderWorkouts,exercises:renderLibrary,progress:renderProgress,profile:renderProfile})[tab]();
  if(tab==='profile') void mountAccount($('#account-panel'),lang);
  if(tab==='workouts') {
    reminders.showBanner();
    reminders.mountMissed($('#fitspace-missed-reminder'));
  }
  timerUpdate();
}
function renderWorkouts() {
  const current=new Date(),todayKey=localDate(current),history=data.history;
  if(data.active&&sessionOpen) return renderSession();
  const todayRoutines=plannedRoutinesForDay(data.routines,data.reminderMoves,todayKey);
  const completedToday=history.some(session=>session.date===todayKey);
  const scheduled=nextScheduledWorkout(data.routines,current,history);
  const routine=data.active??(completedToday?null:todayRoutines[0])??scheduled?.routines[0]??null;
  const isNew=history.length===0;
  const missed=isNew?0:missedScheduledWorkouts(data.routines,history,current);
  const comparison=weeklyTrainingSummary(history,current);
  const sessions=comparison.current.workouts,goal=data.weeklyGoal??3;
  const calendar=weekCalendar(data.routines,history,current,!isNew);
  const recovery=data.recoveryCheckins??{};
  const recoveryToday=recoveryEntryForToday(recovery,current);
  const greeting=current.getHours()<12?'greetingMorning':current.getHours()<18?'greetingAfternoon':'greetingEvening';
  const focusExercises=routine?.ids?.map(id=>({id,move:exercise(id)})).filter(item=>item.move)??[];
  const muscles=[...new Set(focusExercises.map(item=>item.move.group))].map(t).join(' · ');
  const estimate=routine?quickWorkout(routine,10000,data.rest).estimated:null;
  const recentPRs=recentPersonalRecords(history,exercise,3);
  const overload=routine?.ids?.map(id=>({id,move:exercise(id),recommendation:recommendProgression(history,id,normalizedTarget(routine,id),exercise(id),progressionConfig())}))
    .find(item=>item?.recommendation.status!=='insufficient'&&item?.recommendation.previousPerformance);
  const restDay=!data.active&&!todayRoutines.length&&data.routines.some(item=>item.day!==null);
  let action=data.active?btn('continue','resume','accent','play')
    :!data.routines.length?btn('createFirstRoutine','new','accent','plus')
    :isNew&&scheduled?btn('startFirstWorkout','start:'+scheduled.routines[0].id,'accent','play')
    :todayRoutines.length&&!completedToday?(todayRoutines.length===1?btn('startToday','start:'+todayRoutines[0].id,'accent','play'):btn('startToday','pickToday','accent','play'))
    :btn('viewPlan','viewPlan','accent','calendar');
  const title=data.active?safe(name(data.active))
    :todayRoutines.length&&!completedToday?todayRoutines.map(item=>safe(name(item))).join(' · ')
    :completedToday?t('workoutDoneToday')
    :restDay?t('restDayTitle'):t('noScheduledWorkout');
  const context=data.active?t('resumeHint')
    :isNew?t('firstWorkoutText')
    :missed>=2?`${missed} ${t('missedWorkouts')}`
    :restDay&&scheduled?`${t('nextSession')} · ${weekday(scheduled.weekday,'long')}`
    :completedToday?t('todayAlreadyLogged')
    :todayRoutines.length?t('todayHint'):t('setScheduleHint');
  const nextStep=isNew
    ? `<strong>${t('firstWorkoutTitle')}</strong><p>${t('firstWorkoutText')}</p>`
    :overload
    ? `<strong>${t('progressionFor')} ${safe(overload.move[lang][0])}</strong>${progressionCard(routine,overload.id,overload.recommendation,{compact:true})}`
    :scheduled?`<strong>${t('nextSession')} · ${weekday(scheduled.weekday,'long')}</strong><p>${scheduled.routines.map(item=>safe(name(item))).join(' · ')}</p>`
    :`<strong>${t('setScheduleHint')}</strong>`;
  const metric=(label,now,before,unit)=>`<article class="weekly-metric"><span>${label}</span><strong>${num(now)} ${unit}</strong><small>${before===null?t('noComparison'): `${t('lastWeek')} · ${num(before)} ${unit} · ${now-before>0?'+':''}${num(now-before)} ${unit}`}</small></article>`;
  return `<header class="today-greeting"><p class="eyebrow">${safe(fmtDate(current,{weekday:'long',month:'long',day:'numeric'}))}</p><h1>${t(greeting)}</h1>
    <p>${isNew?t('greetingNew'):t('greetingReturning')}</p></header>
  <section id="fitspace-reminder-banner" class="reminder-banner" aria-live="polite"></section><div id="fitspace-missed-reminder"></div>
  <section class="set-card today-focus ${data.active?'is-active':''}">
    <div class="today-focus-copy"><p class="eyebrow">${t(data.active?'active':restDay?'restDay':'todayWorkout')}</p><h2>${title}</h2><p class="today-context">${context}</p>
      ${routine?`<div class="today-meta"><span>${routine.ids.length} ${t('routineCount')}</span>${estimate?`<span>${t('approxTime')} · ${estimate} ${t('minutes')}</span>`:''}${muscles?`<span>${muscles}</span>`:''}</div>`:''}
    </div><div class="today-actions">${action}${routine&&!data.active?btn('adaptWorkout','adapt:'+routine.id,'outline'):''}${todayRoutines.length&&!data.active&&!completedToday?btn('quickToday','quickChoose','outline','timer'):''}<small data-offline-status>${t(offlineReady?'offline':'offlinePreparing')}</small></div>
  </section>
  ${missed>=2&&!data.active?`<aside class="missed-note"><strong>${t('missedNoteTitle')}</strong><p>${t('missedNoteText')}</p></aside>`:''}
  <div class="today-primary-grid">
    <section class="set-card today-goal"><div class="section-head"><h2>${t('weeklyGoal')}</h2>${btn('edit','editGoal','outline')}</div>
      <div class="goal-summary"><strong class="goal-number">${sessions} / ${goal}</strong><span>${t('sessions')}</span></div>
      <progress max="${goal}" value="${Math.min(sessions,goal)}" aria-label="${t('weeklyGoal')}"></progress>
      <div class="goal-days">${calendar.map(day=>`<span class="${day.sessions.length?'logged':''}" aria-label="${weekday(day.weekday)}${day.sessions.length?' · '+t('setDone'):''}">${weekday(day.weekday,'short')}</span>`).join('')}</div>
    </section>
    <section class="set-card week-progress"><div class="section-head"><h2>${t('weeklyTraining')}</h2></div>
      <div class="weekly-metrics">${metric(t('workingSets'),comparison.current.sets,comparison.previous.workouts?comparison.previous.sets:null,t('sets'))}${metric(t('volume'),comparison.current.volume,comparison.previous.workouts?comparison.previous.volume:null,'kg')}</div>
    </section>
  </div>
  <section class="set-card calendar-card"><div class="section-head"><h2>${t('weeklyCalendar')}</h2></div>
    <div class="week-grid today-calendar">${calendar.map(day=>`<div class="${day.isToday?'current ':''}${day.status}" aria-label="${weekday(day.weekday)} · ${t('calendar_'+day.status)}">
      <strong>${weekday(day.weekday,'short')}</strong><span class="calendar-status">${t('calendar_'+day.status)}</span>
      ${day.sessions.length?`<small>${safe(name(day.sessions[0]))}${day.sessions.length>1?' +'+(day.sessions.length-1):''}</small>`:day.scheduled.length?`<small>${day.scheduled.slice(0,2).map(item=>safe(name(item))).join(' · ')}${day.scheduled.length>2?' +'+(day.scheduled.length-2):''}</small>`:''}
    </div>`).join('')}</div>
  </section>
  <div class="today-secondary-grid">
    <section class="set-card next-step"><p class="eyebrow">${t('nextStep')}</p>${nextStep}${overload?btn('steps','exercise:'+overload.id,'outline'):scheduled?btn('viewPlan','viewPlan','outline','calendar'):''}</section>
    <section class="set-card recent-prs"><div class="section-head"><h2>${t('recentRecords')}</h2></div>
      ${recentPRs.length?`<ul>${recentPRs.map(record=>`<li><div><strong>${exerciseName(record.id)}</strong><small>${fmtDate(parseDate(record.date),{dateStyle:'medium'})}</small></div><b>${num(record.weight)} kg</b></li>`).join('')}</ul>`:`<p>${t('noRecentRecords')}</p>`}
    </section>
  </div>
  <section class="today-checkins"><a class="checkin-card" href="#nutrition"><span class="checkin-icon">${icon('nutrition')}</span><span><strong>${t('nutritionCheckin')}</strong><small>${t('nutritionCheckinHint')}</small></span><span aria-hidden="true">›</span></a>
    <button type="button" class="checkin-card" data-action="recovery"><span class="checkin-icon">${icon('recovery')}</span><span><strong>${t('recoveryCheckin')}</strong><small>${recoveryToday?`${t('checkinLogged')} · ${t('energy')}: ${t('energy_'+recoveryToday.energy)}`:t('recoveryCheckinHint')}</small></span><span aria-hidden="true">›</span></button>
  </section>
  <section id="routine-list" class="section"><div class="section-head"><h2>${t('routines')}</h2>${btn('newRoutine','new','outline','plus')}</div><div class="session-actions"><button type="button" data-action="discoverRoutines">${lang==='vi'?'Khám phá lịch tập':'Discover routines'}</button><button type="button" data-action="manageRoutines">${lang==='vi'?'Lịch đã chia sẻ':'Shared routines'}</button></div><div class="routine-grid">${data.routines.length?data.routines.map(item=>`<article class="routine"><div class="routine-top"><span class="routine-icon ${item.theme}">${icon('workouts')}</span><button aria-label="${t('edit')} ${safe(name(item))}" type="button" data-action="edit:${item.id}" class="dots">···</button></div><h3>${safe(name(item))}</h3><p>${item.ids.length} ${t('routineCount')} <span>·</span> ${item.day===null?t('unscheduled'):weekday(item.day,'short')}</p><div class="routine-actions">${btn('start','start:'+item.id,'routine-start','play')}${btn('adaptWorkout','adapt:'+item.id,'outline')}<button type="button" data-action="shareRoutine:${safe(item.id)}">${lang==='vi'?'Chia sẻ':'Share'}</button></div></article>`).join(''):`<p class="empty-state">${t('noRoutines')}</p>`}</div></section>`;
}
const muscleFilterKeys=supportedMuscles;
const gear=supportedEquipment;
const filterChips=(kind,keys,selected)=>keys.map(key=>`<button type="button" class="filter-chip" data-library-filter="${kind}:${key}" aria-pressed="${selected.includes(key)}">${t(key)}</button>`).join('');
function libraryMap() {
  const highlighted={primary:filters.muscles,secondary:[]};
  return `<section class="library-anatomy"><div class="library-anatomy-head"><div><strong>${t('anatomyFilter')}</strong><small>${t('anatomyFilterHint')}</small></div><div class="anatomy-view-toggle">${['front','rear'].map(view=>`<button type="button" class="outline" data-library-view="${view}" aria-pressed="${libraryView===view}">${t(view)}</button>`).join('')}</div></div><div id="library-map" class="library-map">${muscleMap(libraryView,highlighted,t)}</div></section>`;
}
function exercisePerformance(id) {
  const sessions=data.history.filter(session=>(session.sets?.[id]??[]).some(set=>set.completed!==false&&(set.kind??set.type??'working')==='working'&&Number(set.reps)>0));
  const latest=sessions.slice().sort((a,b)=>String(b.completedAt??b.date??'').localeCompare(String(a.completedAt??a.date??'')))[0];
  const sets=(latest?.sets?.[id]??[]).filter(set=>set.completed!==false&&(set.kind??set.type??'working')==='working');
  return {count:sessions.length,latest,sets,last:sets.at(-1)};
}
function isExerciseFavorite(id) {return (data.exerciseFavorites??[]).includes(id);}
function exerciseCard(item) {
  const favorite=isExerciseFavorite(item.id),performance=exercisePerformance(item.id);
  const side=item.primary.some(key=>['lats','trap','ham','glutes','erectors'].includes(key))?'rear':'front';
  const previous=performance.last?`${['bodyweight','band'].includes(item.loadMode)?loadModeLabel(item.loadMode):`${num(performance.last.weight)} kg`} × ${num(performance.last.reps)} ${t(item.measure==='seconds'?'seconds':'reps')}`:'';
  return `<article class="exercise-card"><div class="exercise-card-top"><div class="card-anatomy">${muscleMap(side,item,t,false)}</div><button type="button" class="favorite-toggle" data-action="favorite:${item.id}" aria-label="${t(favorite?'removeFavorite':'addFavorite')}" aria-pressed="${favorite}">${favorite?'★':'☆'}</button></div>
    <button type="button" class="exercise-card-open" data-action="exercise:${item.id}"><h3>${safe(item[lang][0])}</h3><p>${t(item.group)} · ${t(item.equipment)}</p><span class="exercise-tags"><span>${t('pattern_'+item.movementPattern)}</span><span>${t('difficulty_'+item.difficulty)}</span></span>
    <small class="exercise-history">${performance.count?`${t('lastPerformance')}: ${previous} · ${fmtDate(parseDate(performance.latest.date),{dateStyle:'medium'})} · ${performance.count} ${t('sessions')}`:t('noExerciseHistory')}</small></button></article>`;
}
function libraryShortcuts() {
  const favorites=(data.exerciseFavorites??[]).map(exercise).filter(Boolean);
  const recent=(data.recentExercises??[]).map(exercise).filter(Boolean).slice(0,6);
  if(filters.query||filters.muscles.length||filters.equipment.length||filters.difficulty.length) return '';
  return `<div id="library-shortcuts" class="library-shortcuts">${favorites.length?`<section class="library-shelf"><h2>${t('favorites')}</h2><div class="exercise-grid">${favorites.map(exerciseCard).join('')}</div></section>`:''}${recent.length?`<section class="library-shelf"><h2>${t('recentExercises')}</h2><div class="exercise-grid">${recent.map(exerciseCard).join('')}</div></section>`:''}</div>`;
}
function renderLibrary() {
  const routines=data.routines;
  const adaptive=routines.length?`<section class="set-card adaptive-train-entry"><div><h2>${t('adaptWorkout')}</h2><p>${t('adaptiveIntro')}</p></div><label>${t('routines')}<select id="adaptive-library-routine">${routines.map(item=>`<option value="${item.id}">${safe(name(item))}</option>`).join('')}</select></label>${btn('adaptWorkout','adaptSelected','accent')}</section>`:'';
  return `<div class="page-heading library-heading"><div><h1>${t('library')}</h1><p>${t('libraryText')}</p></div>${btn('newCustomExercise','newCustomExercise','accent','plus')}</div>${adaptive}${libraryMap()}
    <label class="search library-search">${icon('search')}<input id="query" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${safe(filters.query)}"></label>
    <section class="library-filters"><div class="filter-group"><strong>${t('allMuscles')}</strong><div class="filter-chips">${filterChips('muscle',muscleFilterKeys,filters.muscles)}</div></div>
      <div class="filter-group"><strong>${t('allEquipment')}</strong><div class="filter-chips">${filterChips('equipment',gear,filters.equipment)}</div></div>
      <div class="filter-group"><strong>${t('difficulty')}</strong><div class="filter-chips">${filterChips('difficulty',['beginner','intermediate','advanced'],filters.difficulty)}</div></div>
      <button type="button" class="outline clear-library-filters" data-action="clearLibraryFilters">${t('clearFilters')}</button></section>
    <div id="library-shortcut-slot">${libraryShortcuts()}</div><div class="section-head library-results-heading"><h2>${t('allExercises')} <span id="library-result-count"></span></h2></div><div id="exercise-results" class="exercise-grid">${exerciseResults()}</div>`;
}
function exerciseResults() {
  const result=allExercises().filter(item=>matchesExerciseFilters(item,filters,dict[lang]));
  const count=$('#library-result-count');if(count) count.textContent=`(${result.length})`;
  return result.length?result.map(exerciseCard).join(''):`<p class="empty-state">${t('emptySearch')}</p>`;
}
function createCustomExerciseModal() {
  const checkboxes=(name,keys,required=false)=>`<div class="exercise-checkbox-grid">${keys.map(key=>`<label><input type="checkbox" name="${name}" value="${key}" ${required?'required':''}>${t(key)}</label>`).join('')}</div>`;
  const alternatives=allExercises().map(item=>`<option value="${item.id}">${safe(item[lang][0])} · ${t(item.equipment)}</option>`).join('');
  modal(t('newCustomExercise'),`<form id="custom-exercise-form" class="custom-exercise-form">
    <div class="custom-name-grid"><label>${t('nameEnglish')}<input name="nameEn" required maxlength="80"></label><label>${t('nameVietnamese')}<input name="nameVi" required maxlength="80"></label></div>
    <div class="custom-name-grid"><label>${t('muscleGroup')}<select name="group" required>${supportedGroups.map(key=>`<option value="${key}">${t(key)}</option>`).join('')}</select></label><label>${t('equipment')}<select name="equipment" required>${gear.map(key=>`<option value="${key}">${t(key)}</option>`).join('')}</select></label>
    <label>${t('movementPattern')}<select name="movementPattern" required>${movementPatternKeys.map(key=>`<option value="${key}">${t('pattern_'+key)}</option>`).join('')}</select></label><label>${t('difficulty')}<select name="difficulty" required>${['beginner','intermediate','advanced'].map(key=>`<option value="${key}">${t('difficulty_'+key)}</option>`).join('')}</select></label></div>
    <fieldset><legend>${t('primaryMuscles')}</legend>${checkboxes('primary',supportedMuscles,true)}</fieldset><fieldset><legend>${t('secondaryMuscles')}</legend>${checkboxes('secondary',supportedMuscles)}</fieldset>
    <label>${t('steps')} · EN<textarea name="stepsEn" required placeholder="${t('stepsPlaceholder')}" rows="3"></textarea></label><label>${t('steps')} · VI<textarea name="stepsVi" required rows="3"></textarea></label>
    <div class="custom-name-grid"><label>${t('breathing')} · EN<textarea name="breathingEn" required rows="2"></textarea></label><label>${t('breathing')} · VI<textarea name="breathingVi" required rows="2"></textarea></label><label>${t('mistakes')} · EN<textarea name="mistakesEn" required rows="2"></textarea></label><label>${t('mistakes')} · VI<textarea name="mistakesVi" required rows="2"></textarea></label></div>
    <label>${t('alternatives')}<select name="alternatives" multiple size="4">${alternatives}</select><small>${t('alternativesHint')}</small></label>
    <p class="custom-data-note">${t('customExerciseScope')}</p><button class="accent" type="submit">${t('saveCustomExercise')}</button></form>`);
}
const blankSet = (kind='working') => ({kind,reps:'',weight:'',rpe:'',rir:'',completed:false});
const hasEntries = sets => sets.some(set=>set.completed || ['reps','weight','rpe','rir'].some(key=>set[key]!==''));
const swapChoices = (session,id) => (session.targets?.[id]?.alternatives ?? [])
  .filter(choice=>!session.ids.includes(choice.id));
function previousExercise(id,inline=false) {
  const recent=latestExercise(data.history,id);
  if(!recent) return '';
  const set=recent.sets[id].at(-1);
  const load=set.weight==='' ? '' : num(set.weight)+' kg × ';
  const reps=num(set.reps)+' '+t('reps');
  const side=recent.targets?.[id]?.perSide?' / '+t('perSide'):'';
  const tag=inline?'span':'p';
  return `<${tag} class="previous-set">${t('previousSet')} · ${fmtDate(parseDate(recent.date),{dateStyle:'medium'})} · ${load}${reps}${side}</${tag}>`;
}
const setFields=[['weight','weight',0,9999,.01],['reps','reps',1,999,1]];
const muscleLabel=(id,list)=>list.length?`<span class="muscle-chip ${id}">${list.map(key=>t(key)).join(' · ')}</span>`:'';
function renderSet(id,set,index,previous,session,target) {
  const kind=setKind(set),metric=session.effortMode==='rir'?'rir':'rpe';
  const previousLoad=['bodyweight','band'].includes(target.loadMode)?loadModeLabel(target.loadMode):`${num(previous?.weight)} kg`;
  const previousText=previous?`${previousLoad} × ${num(previous.reps)}`:'—';
  return `<div class="lift-set ${set.completed?'set-completed':''} ${kind==='warmup'?'is-warmup':kind==='drop'?'is-drop':''}">
    <div class="lift-set-label"><strong>${index+1}</strong><span class="set-kind">${t('setType_'+kind)}</span><small>${t('previousColumn')} · ${previousText}</small></div>
    ${setFields.map(([field,label,min,max,step])=>`<label class="lift-value"><span>${field==='weight'?loadModeLabel(target.loadMode):t(field==='reps'&&target.measure==='seconds'?'seconds':label)}</span><input type="number" min="${min}" max="${max}" step="${step}" inputmode="${step<1?'decimal':'numeric'}" data-set="${id}:${index}:${field}" aria-label="${t(field==='reps'&&target.measure==='seconds'?'seconds':label)} ${index+1}" value="${safe(set[field])}" ${field==='reps'?'required':''} ${set.completed?'readonly':''}></label>`).join('')}
    <label class="lift-value effort-value"><span>${t(metric)}</span><input type="number" min="${metric==='rir'?0:1}" max="10" step="0.5" inputmode="decimal" data-set="${id}:${index}:${metric}" aria-label="${t(metric)} ${index+1}" value="${safe(set[metric])}" ${set.completed?'readonly':''}></label>
    <label class="set-check-wrap"><input type="checkbox" class="set-check" data-complete="${id}:${index}" aria-label="${t('markSet')} ${index+1}" ${set.completed?'checked':''}></label>
    <button type="button" class="remove-set" aria-label="${t('remove')} ${t('sets')} ${index+1}" data-action="removeSet:${id}:${index}">×</button>
  </div>`;
}
function sessionTotals(session) {
  const all=Object.values(session.sets).flat();
  const done=all.filter(set=>set.completed&&setKind(set)==='working').length;
  const planned=all.filter(set=>setKind(set)==='working').length;
  const tonnage=Object.entries(session.sets).reduce((total,[id,list])=>total+list.filter(set=>set.completed&&setKind(set)!=='warmup')
    .reduce((sum,set)=>sum+setVolume(set),0)*(session.targets?.[id]?.perSide?2:1),0);
  return `${done}/${planned} ${t('workingSets')} · ${num(tonnage)} kg`;
}
function renderWorkoutExercise(session,id,index) {
  const item=exercise(id);if(!item) return '';
  const target=session.targets?.[id]??{};
  const recommendation=recommendProgression(data.history,id,target,item,progressionConfig());
  const previous=latestComparableExercise(data.history,id,target);
  const prior=(previous?.sets?.[id]??[]).filter(set=>setKind(set)==='working'&&set.completed!==false);
  let working=0;
  const rows=(session.sets[id]??[]).map((set,position)=>{
    const kind=setKind(set),from=kind==='warmup'?null:kind==='drop'?prior.at(-1):prior[Math.min(working++,Math.max(0,prior.length-1))];
    return renderSet(id,set,position,from,session,target);
  }).join('');
  const former=session.plannedByActual?.[id];
  const primary=muscleLabel('primary',item.primary),secondary=muscleLabel('secondary',item.secondary);
  const mapView=item.primary.some(key=>['lats','trap','ham','glutes','erectors'].includes(key))?'rear':'front';
  return `<article class="workout-exercise" id="workout-exercise-${id}">
    <header class="workout-exercise-head"><div class="workout-exercise-title"><small>${t('exercisePosition')} ${index+1}/${session.ids.length}</small><h2>${safe(item[lang][0])}</h2>
      <div class="workout-muscle-list">${primary}${secondary}</div>
      ${former&&former!==id?`<small class="previous-set">${t('plannedExercise')} · ${exerciseName(former)}</small>`:''}
    </div><div class="workout-exercise-controls"><button type="button" class="outline" aria-label="${t('moveExerciseUp')}" data-action="moveExerciseUp:${id}" ${index===0?'disabled':''}>↑</button><button type="button" class="outline" aria-label="${t('moveExerciseDown')}" data-action="moveExerciseDown:${id}" ${index===session.ids.length-1?'disabled':''}>↓</button></div></header>
    <div class="workout-context"><div class="workout-mini-map">${muscleMap(mapView,item,t,false)}</div><div class="workout-context-copy">
      <p>${previous?`${t('previousWorkout')} · ${fmtDate(parseDate(previous.date),{dateStyle:'medium'})} · ${prior.length} ${t('workingSets')}`:t('noPreviousPerformance')}</p>
      <p>${target.sets??3} × ${target.min??8}–${target.max??12} ${t(target.measure==='seconds'?'seconds':'reps')}${recommendation.previousPerformance?` · ${t('recommendedLoad')} ${recommendation.suggestedWeight===null?loadModeLabel(target.loadMode):`${num(recommendation.suggestedWeight)} kg`}`:''}</p>
      ${progressionCard(session,id,recommendation,{compact:true})}
      <div class="session-actions">${btn('steps','exercise:'+id,'outline')}${swapChoices(session,id).length?btn('swap','swap:'+id,'outline'):''}${previous?btn('copyPrevious','copyPrevious:'+id,'outline'):''}</div>
    </div></div>
    <div class="lift-set-heading"><span>${t('sets')}</span><span>${loadModeLabel(target.loadMode)}</span><span>${t(target.measure==='seconds'?'seconds':'reps')}</span><span>${t(session.effortMode==='rir'?'rir':'rpe')}</span><span>${t('setDone')}</span></div>
    <div class="lift-set-list">${rows}</div>
    <div class="workout-exercise-actions">${btn('addWarmup','addWarmup:'+id,'outline')}${btn('addSet','addSet:'+id,'outline','plus')}${btn('addDropSet','addDropSet:'+id,'outline')}</div>
  </article>`;
}
function renderSession() {
  const session=data.active;
  const elapsed=sessionDurationSeconds(session);
  const clock=`${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;
  return `<form id="workout-form" novalidate><header class="workout-session-top"><div class="workout-session-title"><p class="eyebrow">${t('session')}</p><h1>${safe(name(session))}</h1><p id="session-totals">${sessionTotals(session)}</p></div>
      <div class="workout-session-timers">${helpControl('rest',t('rest'))}<div class="workout-duration"><small>${t('workoutTimer')}</small><strong id="workout-clock">${clock}</strong></div><div id="rest-timer-slot" aria-live="polite"></div></div>
    </header><div class="workout-toolbar"><label>${t('effortMode')}<select id="effort-mode"><option value="rpe" ${session.effortMode!=='rir'?'selected':''}>RPE</option><option value="rir" ${session.effortMode==='rir'?'selected':''}>RIR</option></select></label><span>${t('draftSaved')}</span>${helpControl('workout','RPE / RIR')}</div>
    <div class="workout-exercise-list">${session.ids.map((id,index)=>renderWorkoutExercise(session,id,index)).join('')}</div>
    <div class="workout-footer-actions">${btn('addExercise','addSessionExercise','outline','plus')}${btn('backToOverview','hideSession','outline')}${btn('discard','discard','outline')}</div>
    <button class="accent workout-finish" type="submit">${t('finish')}</button></form>`;
}
function workoutSummary(session,historyBefore,newBadges=[]) {
  const stats=analyzeWorkout(session,historyBefore,exercise);
  const records=Object.values(stats.prByExercise);
  const compare=stats.previous;
  modal(t('workoutSummary'),`<p><strong>${safe(name(session))}</strong></p><div class="workout-summary-grid">
    <div><small>${t('workoutTimer')}</small><strong>${Math.floor(stats.durationSeconds/60)}:${String(stats.durationSeconds%60).padStart(2,'0')}</strong></div>
    <div><small>${t('workingSets')}</small><strong>${stats.workingSets}</strong></div>
    <div><small>${t('dropSets')}</small><strong>${stats.dropSets}</strong></div>
    <div><small>${t('volume')}</small><strong>${num(stats.volume)} kg</strong></div></div>
    ${compare?`<section class="summary-compare"><h3>${t('comparePrevious')}</h3><p>${stats.volumeChange>0?'+':''}${num(stats.volumeChange)} kg ${t('volume')}</p><p>${t('workingSets')} ${stats.workingSets} · ${t('previousColumn')} ${Object.values(compare.sets??{}).flat().filter(set=>setKind(set)==='working').length}</p>${Number.isFinite(compare.durationSeconds)?`<p>${t('workoutTimer')} · ${Math.floor(stats.durationSeconds/60)}:${String(stats.durationSeconds%60).padStart(2,'0')} / ${Math.floor(compare.durationSeconds/60)}:${String(compare.durationSeconds%60).padStart(2,'0')}</p>`:''}</section>`:`<p>${t('noPreviousSession')}</p>`}
    ${records.length?`<h3>${t('newPR')}</h3><ul>${records.map(row=>`<li>${exercise(row.id)[lang][0]} · ${num(row.weight)} kg × ${num(row.reps)} ${t('reps')}</li>`).join('')}</ul>`:`<p>${t('noNewPR')}</p>`}
    ${newBadges.length?`<p role="status"><strong>${lang==='vi'?'Thành tích mới':'New achievements'}</strong> · ${newBadges.map(badgeName).join(' · ')}</p>`:''}
    ${btn('close','close','accent')}`);
}
function renderMuscleVolume(sessions) {
  const totals=weeklyMuscleSets(sessions,exercise);
  const rows=Object.entries(totals).map(([key,count])=>{
    const zone=count<10?'below':count<=20?'within':'above';
    return `<div class="muscle-volume-row ${zone}"><div><strong>${t(key)}</strong><span>${num(count)} ${t('sets')} · ${t('volume_'+zone)}</span></div>
      <div class="muscle-volume-track" aria-hidden="true"><i style="width:${Math.min(count,20)*5}%"></i><em></em></div></div>`;
  }).join('');
  return `<section class="set-card"><h2>${t('weeklyMuscleVolume')}</h2><p>${t('weeklyVolumeHint')}</p><div class="muscle-volume">${rows}</div></section>`;
}
function renderWeekReview(sessions,prior) {
  const now=weeklyMuscleSets(sessions,exercise), before=weeklyMuscleSets(prior,exercise);
  const reduced=Object.entries(now).filter(([key,count])=>count<before[key]).sort(([a,x],[b,y])=>(before[b]-y)-(before[a]-x));
  const improved=weeklyImprovements(sessions,prior).filter(item=>exercise(item.id));
  const sessionList=sessions.map(session=>`<li>${safe(name(session))} · ${fmtDate(parseDate(session.date),{weekday:'short',day:'numeric',month:'short'})}</li>`).join('');
  return `<section class="set-card"><h2>${t('weekReview')}</h2><p>${t('weekReviewHint')}</p>
    ${sessionList?`<ul>${sessionList}</ul>`:`<p>${t('noWeekSessions')}</p>`}
    <h3>${t('repImprovements')}</h3>
    ${improved.length?`<ul>${improved.map(item=>`<li>${exercise(item.id)[lang][0]} · ${num(item.weight)} kg · ${num(item.from)} → ${num(item.to)} ${t('reps')}</li>`).join('')}</ul>`:`<p>${t('noComparableGain')}</p>`}
    <h3>${t('lowerWeeklySets')}</h3>
    ${reduced.length?`<ul>${reduced.map(([key,count])=>`<li>${t(key)} · ${num(before[key])} → ${num(count)} ${t('sets')}</li>`).join('')}</ul>`:`<p>${t('noLowerSets')}</p>`}</section>`;
}
function progressHistoryModal(title,sessions) {
  const rows=[...sessions].sort((a,b)=>sessionDate(b).localeCompare(sessionDate(a))).map(session=>`<button class="progress-history-row" data-action="progressSession:${safe(session.id??'')}" data-session-date="${safe(sessionDate(session))}"><span><strong>${safe(name(session))}</strong><small>${fmtDate(parseDate(sessionDate(session)),{dateStyle:'medium'})}</small></span><span>${Number(session.durationSeconds)>0?`${Math.round(session.durationSeconds/60)} ${t('minutes')}`:t('durationUnlogged')}</span></button>`).join('');
  modal(title,rows||`<p>${t('noHistory')}</p>`);
}
function progressSessionModal(target) {
  const session=data.history.find(item=>(target.dataset.action.split(':')[1]&&String(item.id)===target.dataset.action.split(':')[1])||(!target.dataset.action.split(':')[1]&&sessionDate(item)===target.dataset.sessionDate));
  if(!session)return;
  const details=Object.entries(session.sets??{}).map(([id,sets])=>`<div class="progress-session-exercise"><strong>${safe(exercise(id)?.[lang]?.[0]??id)}</strong>${sets.filter(set=>set.completed!==false&&['working','drop'].includes(setKind(set))).map(set=>`<span>${setKind(set)==='drop'?t('setType_drop'):t('setType_working')} · ${set.weight?`${num(set.weight)} kg × `:''}${num(set.reps)} ${t((session.targets?.[id]?.measure??exercise(id)?.measure)==='seconds'?'seconds':'reps')}</span>`).join('')}</div>`).join('');
  modal(`${safe(name(session))} · ${fmtDate(parseDate(sessionDate(session)),{dateStyle:'medium'})}`,`${Number(session.durationSeconds)>0?`<p>${t('trainingDuration')}: ${Math.round(session.durationSeconds/60)} ${t('minutes')}</p>`:''}${details||`<p>${t('noHistory')}</p>`}`);
}
function progressBodyHistoryModal() {
  const body=readProgressBodyData(),allDates=new Set([...Object.keys(body.weights??{}),...Object.keys(body.measurements??{})]);
  const allowed=new Set(filterProgressSessions([...allDates].map(date=>({date})),progressRange,new Date()).map(sessionDate));
  const rows=[...allowed].sort().reverse().map(date=>{const measures=body.measurements?.[date]??{};return `<div class="progress-history-row"><span><strong>${fmtDate(parseDate(date),{dateStyle:'medium'})}</strong><small>${Object.entries(measures).map(([key,value])=>`${t(key)} ${num(value)} cm`).join(' · ')||t('bodyEmpty')}</small></span><span>${body.weights?.[date]?`${num(body.weights[date])} kg`:''}</span></div>`;}).join('');
  modal(t('bodyTrends'),rows||`<p>${t('bodyEmpty')}</p>`);
}
function progressTrendChart(points,valueKey,unit,{empty=t('noHistory')}={}) {
  if(!points.length)return `<div class="progress-empty-chart"><p>${empty}</p></div>`;
  const values=points.map(point=>Number(point[valueKey])),max=Math.max(...values),min=Math.min(...values),span=max-min||1,w=600,h=160,pad=20;
  const coords=values.map((value,index)=>({x:pad+(points.length===1?0:index*(w-pad*2)/(points.length-1)),y:h-pad-(value-min)/span*(h-pad*2)}));
  const poly=coords.map(point=>`${point.x},${point.y}`).join(' ');
  return `<div class="progress-chart-wrap"><svg class="progress-line-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t('progressChart')} ${safe(unit)}"><line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" class="chart-axis"/><polyline points="${poly}" class="chart-line"/>${coords.map((point,index)=>`<circle cx="${point.x}" cy="${point.y}" r="5" class="chart-dot"><title>${safe(points[index].date)} · ${num(values[index])} ${safe(unit)}</title></circle>`).join('')}</svg><div class="chart-endpoints"><span>${safe(points[0].date)}</span><strong>${num(values.at(-1))} ${safe(unit)}</strong><span>${safe(points.at(-1).date)}</span></div></div>`;
}
function progressSessionHasGroup(session,group) {
  const itemIds=Object.keys(session.sets??{});
  return itemIds.some(id=>{const item=exercise(id);return item&&(groupsForProgress(item.primary).has(group)||groupsForProgress(item.secondary).has(group));});
}
function groupsForProgress(keys) {
  return new Set(Object.entries(muscleBuckets).filter(([,values])=>values.some(value=>keys?.includes(value))).map(([key])=>key));
}
function progressSources(kind,value) {
  const sessions=filterProgressSessions(data.history,progressRange,new Date());
  if(kind==='sessions')return sessions;
  if(kind==='duration')return durationSeries(sessions).map(item=>item.session);
  if(kind==='records') {const ids=new Set(personalRecordEvents(filterProgressSessions(data.history,'all',new Date()),exercise).filter(record=>sessions.some(session=>sessionDate(session)===record.date)).map(item=>item.session));return [...ids];}
  if(kind==='exercise')return sessions.filter(item=>item.sets?.[progressExerciseId]?.some(set=>set.completed!==false&&setKind(set)==='working'));
  if(kind==='muscle')return sessions.filter(item=>Object.entries(item.sets??{}).some(([id,sets])=>{const itemExercise=exercise(id);return itemExercise&&sets.some(set=>set.completed!==false&&setKind(set)==='working'&&Number(set.reps)>0)&&(groupsForProgress(itemExercise.primary).has(value)||groupsForProgress(itemExercise.secondary).has(value));}));
  return sessions.filter(session=>Object.entries(session.sets??{}).some(([id,sets])=>{
    const item=exercise(id),target=session.targets?.[id]??{},mode=target.loadMode??item?.loadMode??(item?.equipment==='bodyweight'?'bodyweight':'external'),measure=target.measure??item?.measure??'reps';
    if(kind==='sets')return sets.some(set=>set.completed!==false&&setKind(set)==='working');
    if(kind==='external')return mode==='external'&&measure!=='seconds'&&sets.some(set=>set.completed!==false&&Number(set.weight)>0&&['working','drop'].includes(setKind(set)));
    return false;
  }));
}
function renderProgress() {
  const today=new Date(),all=filterProgressSessions(data.history,'all',today),sessions=filterProgressSessions(data.history,progressRange,today);
  const metrics=trainingMetrics(sessions,exercise,data.weeklyGoal??3,today,progressRange),currentMetrics=trainingMetrics(all,exercise,data.weeklyGoal??3,today,'all');
  const weekNow=filterProgressSessions(data.history,'all',today).filter(item=>sessionDate(item)>=localDate(new Date(today.getFullYear(),today.getMonth(),today.getDate()-((today.getDay()+6)%7),12)));
  const weekBefore=all.filter(item=>{const offset=(today.getDay()+6)%7,start=new Date(today.getFullYear(),today.getMonth(),today.getDate()-offset-7,12),end=new Date(start);end.setDate(end.getDate()+offset+1);const d=parseDate(sessionDate(item));return d>=start&&d<end;});
  const muscleSessionCounts={};
  for(const session of weekNow) {
    const seen=new Set();
    for(const [id,sets] of Object.entries(session.sets??{}))if(sets.some(set=>set.completed!==false&&setKind(set)==='working'&&Number(set.reps)>0))for(const group of groupsForProgress(exercise(id)?.primary))seen.add(group);
    for(const group of seen)muscleSessionCounts[group]=(muscleSessionCounts[group]??0)+1;
  }
  const frequentMuscle=Object.entries(muscleSessionCounts).sort((a,b)=>b[1]-a[1])[0];
  const todayWeekIndex=(today.getDay()+6)%7;
  const routineIdentityComplete=weekNow.every(session=>Boolean(session.routineId));
  const pendingRoutine=routineIdentityComplete&&data.routines.find(routine=>routine.day!==null&&routine.day!==undefined&&(Number(routine.day)+6)%7<todayWeekIndex&&!weekNow.some(session=>session.routineId===routine.id));
  const muscle=muscleSetBalance(weekNow,exercise),rangeDates=new Set(sessions.map(sessionDate)),records=personalRecordEvents(all,exercise).filter(record=>rangeDates.has(record.date)).slice().reverse().slice(0,8);
  const exerciseIds=[...new Set(sessions.flatMap(session=>Object.keys(session.sets??{})))].filter(id=>exercise(id));
  if(!exerciseIds.includes(progressExerciseId))progressExerciseId=exerciseIds[0]??'';
  const exerciseSeries=progressExerciseId?exerciseProgressSeries(sessions,progressExerciseId,exercise):[];
  const currentDuration=durationSeries(sessions),body=readProgressBodyData();
  const bodyMetricValues=progressBodyMetric==='weight'?body.weights:Object.fromEntries(Object.entries(body.measurements??{}).map(([date,values])=>[date,values[progressBodyMetric]]).filter(([,value])=>value!==undefined));
  const bodyMetricSeries=bodySeries(bodyMetricValues,progressRange,today),bodyMetricUnit=progressBodyMetric==='weight'?'kg':'cm';
  const bodyRangeDates=new Set(filterProgressSessions([...new Set([...Object.keys(body.weights??{}),...Object.keys(body.measurements??{})])].map(date=>({date})),progressRange,today).map(sessionDate));
  const measurementRows=Object.entries(body.measurements??{}).filter(([date])=>bodyRangeDates.has(date)).sort(([a],[b])=>b.localeCompare(a)).slice(0,5);
  const recommendations=progressionCandidates(data.routines,4);
  const activeHistory=all.length>0;
  const cards=[['workouts',metrics.workouts,`${currentMetrics.weekSessions} ${t('thisWeek')}`, 'sessions'],['externalVolume',`${num(metrics.externalVolume)} kg`,t('externalVolumeHint'),'external'],['workingSets',num(metrics.workingSets),t('workingSetsOnly'),'sets'],['consistency',`${metrics.consistency}%`,`${metrics.weeksMet}/${metrics.periodWeeks} ${t('weeksGoalMet')}`,'sessions'],['averageDuration',metrics.averageDuration===null?t('notAvailable'):`${Math.round(metrics.averageDuration/60)} ${t('minutes')}`,t('durationActualOnly'),'duration']];
  const muscleRows=Object.entries(muscle).filter(([,value])=>value.primary||value.secondary).sort((a,b)=>b[1].effective-a[1].effective).map(([group,value])=>`<button class="muscle-balance-row" data-action="progressMuscle:${group}"><span><strong>${t(group)}</strong><small>${num(value.primary)} ${t('primarySets')} + ${num(value.secondary)} ${t('secondarySets')}</small></span><span class="muscle-balance-value">${num(value.effective)} ${t('effectiveSets')}</span><span class="muscle-balance-track"><i style="width:${Math.min(100,value.primary/20*100)}%"></i><em style="width:${Math.min(100,value.secondary*.5/20*100)}%"></em></span></button>`).join('');
  const seriesMode=exerciseSeries[0];
  const progressionUnit=seriesMode?.measure==='seconds'?t('seconds'):seriesMode?.loadMode==='external'?(progressExerciseMetric==='reps'?t('reps'):'kg'):t('reps');
  const progressionPoints=exerciseSeries.map(item=>({date:item.date,value:item.measure==='seconds'?item.seconds:item.loadMode==='external'?(progressExerciseMetric==='reps'?item.reps:(item.load??0)):item.reps}));
  const prs=records.map(record=>`<button class="progress-history-row" data-action="progressSession:${safe(record.session.id??'')}" data-session-date="${safe(record.date)}"><span><strong>${safe(exercise(record.id)?.[lang]?.[0]??record.id)}</strong><small>${fmtDate(parseDate(record.date),{dateStyle:'medium'})}</small></span><span>${record.type==='load'?`${num(record.value)} kg × ${num(record.reps)}`:record.type==='reps'?`${num(record.value)} ${t('reps')} · ${num(record.weight)} kg`:record.type==='time'?`${num(record.value)} ${t('seconds')}`:`${num(record.value)} ${t('reps')}`}</span></button>`).join('');
  const volumeInsight=currentMetrics.weekSessions?`${frequentMuscle&&frequentMuscle[1]>=2?t('insightMuscleFrequency').replace('{muscle}',t(frequentMuscle[0])).replace('{count}',frequentMuscle[1]):t('insightSessions').replace('{count}',currentMetrics.weekSessions)} ${pendingRoutine?t('routineNotLogged').replace('{routine}',safe(name(pendingRoutine))):`${t('previousWeekToDate')}: ${weekBefore.length} ${t('sessions').toLowerCase()}.`}`:t('insightNoSessions');
  const noData=activeHistory?'':`<section class="set-card progress-empty-state"><h2>${t('progressEmptyTitle')}</h2><p>${t('progressEmptyText')}</p>${btn('startFirstWorkout','progressStart','accent')}</section>`;
  return `<div class="page-heading progress-heading"><div><p class="eyebrow">${t('progressEyebrow')}</p><h1>${t('progress')}</h1><p>${t('progressIntro')}</p></div><label class="progress-range-label">${t('range')}<select id="progress-range">${[['7',t('range7')],['30',t('range30')],['90',t('range90')],['6m',t('range6m')],['1y',t('range1y')],['all',t('rangeAll')]].map(([value,label])=>`<option value="${value}" ${progressRange===value?'selected':''}>${label}</option>`).join('')}</select></label></div><section class="set-card wrapped-entry"><div><h2>FITSPACE Wrapped</h2><p>${lang==='vi'?'Nhìn lại tuần, tháng và năm tập luyện.':'Your training week, month and year in review.'}</p></div><button type="button" class="accent" data-action="wrapped">${lang==='vi'?'Xem recap':'Open recap'}</button></section>${noData}${recommendations.length?`<section class="set-card progression-list"><h2>${t('progressionTitle')}</h2><p>${t('progressionDisclaimer')}</p>${recommendations.map(({routine,id,rec})=>progressionCard(routine,id,rec)).join('')}</section>`:''}
    <section class="progress-insight set-card"><span class="eyebrow">${t('weeklyInsight')}</span><p>${volumeInsight}</p></section>
    <section class="progress-kpis">${cards.map(([key,value,detail,filter])=>`<button class="progress-kpi" data-action="progressMetric:${filter}"><small>${t(key)}</small><strong>${value}</strong><span>${detail}</span></button>`).join('')}</section>
    <div class="progress-two-column"><section class="set-card"><div class="section-head"><h2>${t('sessionFrequency')}</h2>${btn('history','progressMetric:sessions','outline')}</div><div class="progress-frequency"><button data-action="progressMetric:sessions"><small>${t('thisWeek')}</small><strong>${currentMetrics.weekSessions}</strong></button><button data-action="progressMetric:sessions"><small>${t('thisMonth')}</small><strong>${currentMetrics.monthSessions}</strong></button><button data-action="progressMetric:sessions"><small>${t('weeklyGoal')}</small><strong>${currentMetrics.goalProgress}/${currentMetrics.weeklyGoal}</strong></button></div><progress max="${currentMetrics.weeklyGoal}" value="${currentMetrics.goalProgress}" aria-label="${t('weeklyGoal')}"/><small>${t('completedSessions')} · ${metrics.workouts} ${t('inSelectedPeriod')}</small></section>
    <section class="set-card"><h2>${t('trainingDuration')}</h2><p>${t('durationActualOnly')}</p>${progressTrendChart(currentDuration.map(item=>({date:fmtDate(parseDate(item.date),{month:'short',day:'numeric'}),value:item.minutes})), 'value',t('minutes'))}<button class="outline" data-action="progressMetric:duration">${t('openHistory')}</button></section></div>
    <section class="set-card"><div class="section-head"><div><h2>${t('weeklyMuscleBalance')}</h2>${helpControl('progress')}<p>${t('muscleBalanceExplanation')}</p></div></div>${muscleRows?`<div class="muscle-balance-list">${muscleRows}</div><div class="muscle-balance-legend"><span><i class="legend-primary"></i>${t('primaryOneSet')}</span><span><i class="legend-secondary"></i>${t('secondaryHalfSet')}</span></div>`:`<p class="progress-empty-chart">${t('muscleEmpty')}</p>`}</section>
    <section class="set-card"><div class="section-head"><div><h2>${t('exerciseProgression')}</h2><p>${t('exerciseProgressionHint')}</p></div><button class="outline" data-action="progressMetric:exercise">${t('openHistory')}</button></div>${exerciseIds.length?`<label class="progress-select-label">${t('exercise')}<select id="progress-exercise">${exerciseIds.map(id=>`<option value="${safe(id)}" ${id===progressExerciseId?'selected':''}>${safe(exercise(id)[lang][0])}</option>`).join('')}</select></label>${seriesMode?.loadMode==='external'&&seriesMode?.measure!=='seconds'?`<div class="progress-metric-switch"><button class="outline" aria-pressed="${progressExerciseMetric==='load'}" data-action="progressExerciseMode:load">${t('weight')}</button><button class="outline" aria-pressed="${progressExerciseMetric==='reps'}" data-action="progressExerciseMode:reps">${t('reps')}</button></div>`:''}${progressTrendChart(progressionPoints,'value',progressionUnit)}<div class="progress-series-list">${exerciseSeries.slice().reverse().map(item=>`<button class="progress-history-row" data-action="progressSession:${safe(item.session.id??'')}" data-session-date="${safe(item.date)}"><span><strong>${fmtDate(parseDate(item.date),{dateStyle:'medium'})}</strong><small>${item.loadMode==='external'?`${num(item.load??0)} kg · ${num(item.reps)} ${t('reps')}`:`${num(item.reps)} ${item.measure==='seconds'?t('seconds'):t('reps')}`}</small></span><span>${t('openHistory')}</span></button>`).join('')}</div>`:`<p class="progress-empty-chart">${t('noExerciseProgress')}</p>`}</section>
    <section class="set-card"><div class="section-head"><div><h2>${t('records')}</h2>${helpControl('progress')}<p>${t('recordTypesHint')}</p></div><button class="outline" data-action="progressMetric:records">${t('openHistory')}</button></div>${prs||`<p class="progress-empty-chart">${t('noProgressRecords')}</p>`}</section>
    <section class="set-card"><div class="section-head"><div><h2>${t('bodyTrends')}</h2><p>${t('bodyTrendsHint')}</p></div><label class="progress-select-label">${t('measureToView')}<select id="progress-body-metric">${[['weight','bodyWeight'],['waist','waist'],['chest','chestMeasure'],['hips','hips'],['arm','arm'],['thigh','thigh']].map(([key,label])=>`<option value="${key}" ${progressBodyMetric===key?'selected':''}>${t(label)}</option>`).join('')}</select></label></div>${bodyMetricSeries.length?progressTrendChart(bodyMetricSeries.map(item=>({date:fmtDate(parseDate(item.date),{month:'short',day:'numeric'}),value:item.value})),'value',bodyMetricUnit):`<p class="progress-empty-chart">${progressBodyMetric==='weight'?t('bodyEmpty'):t('measureEmpty')}</p>`}<form id="progress-body-entry" class="body-entry-form"><label>${t('date')}<input name="date" type="date" value="${localDate(new Date())}" required></label><label>${t('bodyWeight')}<input name="weight" type="number" min="20" max="500" step="0.1" inputmode="decimal" placeholder="kg"></label>${[['waist','waist'],['chest','chestMeasure'],['hips','hips'],['arm','arm'],['thigh','thigh']].map(([field,label])=>`<label>${t(label)}<input name="${field}" type="number" min="1" max="300" step="0.1" inputmode="decimal" placeholder="cm"></label>`).join('')}<button class="accent" type="submit">${t('saveBodyEntry')}</button></form>${btn('openHistory','progressBodyHistory','outline')}${measurementRows.map(([date,values])=>`<p class="body-measurement-row">${fmtDate(parseDate(date),{dateStyle:'medium'})} · ${Object.entries(values).map(([key,value])=>`${t(key)} ${num(value)} cm`).join(' · ')}</p>`).join('')}</section>
    <section class="set-card"><div class="section-head"><h2>${t('trainingVolume')}</h2>${helpControl('progress')}<button class="outline" data-action="progressMetric:external">${t('openHistory')}</button></div><p>${t('externalVolumeHint')}</p><div class="progress-load-summary"><strong>${num(metrics.externalVolume)} kg</strong><span>${t('externalLoadOnly')}</span><strong>${num(metrics.bodyweightReps)}</strong><span>${t('bodyweightReps')}</span><strong>${num(metrics.bandReps)}</strong><span>${t('bandReps')}</span><strong>${num(metrics.timeSeconds)} s</strong><span>${t('timeWork')}</span></div></section>
    <section class="set-card"><div class="section-head"><h2>${t('history')}</h2>${btn('history','progressMetric:sessions','outline')}</div>${sessions.length?sessions.slice().reverse().slice(0,8).map(item=>`<button class="progress-history-row" data-action="progressSession:${safe(item.id??'')}" data-session-date="${safe(sessionDate(item))}"><span><strong>${safe(name(item))}</strong><small>${fmtDate(parseDate(sessionDate(item)),{dateStyle:'medium'})}</small></span><span>${Number(item.durationSeconds)>0?`${Math.round(item.durationSeconds/60)} ${t('minutes')}`:t('durationUnlogged')}</span></button>`).join(''):`<p class="progress-empty-chart">${t('noHistory')}</p>`}</section>${achievementPanel()}`;
}
const badgeName=id=>badges[id][lang==='vi'?1:0];
const achievementState=(history=data.history)=>achievementProgress(history,exercise,{
  ...data.achievementSettings,weeklyGoal:data.weeklyGoal??3,
});
function achievementPanel(settings=false) {
  const vi=lang==='vi',options=data.achievementSettings??{};
  const title=vi?'Thành tích':'Achievements';
  if(!settings && options.enabled===false)return '';
  const state=achievementState();
  const heading=settings?`<form id="achievement-settings" class="nutrition-form">
    <label class="check"><input type="checkbox" name="enabled" ${options.enabled!==false?'checked':''}>${vi?'Hiện thành tích':'Show achievements'}</label>
    <label class="check"><input type="checkbox" name="notices" ${options.notices!==false?'checked':''}>${vi?'Báo khi đạt cột mốc':'Show milestone notices'}</label>
    <label>${vi?'Mục tiêu cá nhân (tổng số buổi; 0 để tắt)':'Personal goal (total workouts; 0 to disable)'}<input type="number" min="0" max="10000" name="goal" required value="${Number(options.personalGoal)||0}"></label>
    <button class="accent">${t('save')}</button></form>`:`<p>${vi?'Mục tiêu tuần':'Weekly goal'} · ${state.weeklySessions}/${state.weeklyGoal} ${t('sessions')}</p>
    <progress max="${state.weeklyGoal}" value="${Math.min(state.weeklyGoal,state.weeklySessions)}" aria-label="${t('weeklyGoal')}"></progress>
    <p>${vi?'Ngày nghỉ không ảnh hưởng chuỗi đều đặn. Các buổi tập thêm không được tính thêm ngày.':'Rest days do not interrupt consistency. Extra sessions do not count as extra training days.'}</p>
    <ul class="meal-list">${Object.entries(badges).map(([id,badge])=>{
      const count={first:1,ten:10,fifty:50,hundred:100,goal:options.personalGoal}[id];
      return `<li><div><strong>${badgeName(id)}</strong><p>${badge[vi?3:2]}</p><small>${state.earned[id]?vi?'Đã đạt':'Unlocked':count?`${Math.min(count,state.total)}/${count}`:vi?'Chưa đạt':'Locked'}</small></div>${state.earned[id]?`<button type="button" data-share-badge="${id}">${vi?'Chia sẻ':'Share'}</button>`:''}</li>`;
    }).join('')}</ul>`;
  return `<section class="set-card"><h2>${title}</h2>${heading}</section>`;
}
function renderProfile() {
  return `<div class="page-heading"><h1>${t('profile')}</h1><p>${t('device')}</p></div><section id="account-panel" class="set-card"></section><section class="set-card"><a class="outline" href="#help">${helpTitle(lang)}</a></section><section class="set-card"><button type="button" data-action="membership">${membershipLabel(lang)}</button> <button type="button" data-action="reminderSettings">${reminderTitle(lang)}</button></section><section class="set-card"><h2>${t('preferences')}</h2><div class="line"><strong>${t('language')}</strong>${switcher()}</div><div class="line theme-setting"><strong>${t('theme')}</strong><div class="theme-switch" role="group" aria-label="${t('theme')}">${['dark','light'].map(mode=>`<button type="button" data-theme-select="${mode}" aria-pressed="${theme===mode}">${t(mode)}</button>`).join('')}</div></div><div class="line"><label for="duration">${t('timerSeconds')}</label><input id="duration" type="number" min="5" max="600" step="1" value="${data.rest}"></div><div class="line"><div><strong>${t('editPreferences')}</strong>${onboardingPreferences?`<small>${onboardingPreferences.skipped?t('onboardingSkipNotice'):`${t(onboardingPreferences.goal==='muscle'?'goalMuscle':onboardingPreferences.goal==='strength'?'goalStrength':onboardingPreferences.goal==='fitness'?'goalFitness':'goalWeight')} · ${onboardingPreferences.days} ${t('daysLabel')}`}</small>`:''}</div>${btn('editPreferences','editOnboarding','outline')}</div>${standalone()?'':`<div class="line">${btn('install','install','outline','install')}</div>`}<p data-offline-status>${t(offlineReady?'offline':'offlinePreparing')}</p></section>${achievementPanel(true)}${renderProgressionSettings()}<section class="set-card"><h2>${t('backupTitle')}</h2><p>${t('backupHint')}</p><div class="session-actions">${btn('backupExport','backupExport','outline','install')}<button type="button" data-action="exportPersonalData">${lang==='vi'?'Xuất dữ liệu cá nhân':'Export personal data'}</button>${btn('backupImport','backupImport','outline')}</div><input type="file" id="history-file" accept="application/json,.json" hidden></section>`;
}
function exportHistory() {
  const file=new Blob([JSON.stringify({format:'fitspace-history',version:1,history:data.history},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;
  link.download='FITSPACE-history-'+localDate(new Date())+'.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function downloadRoutineTemplate() {
  const ids=['bench','row','squat'];
  const template={format:'fitspace-routine',version:1,routines:[{names:{en:'My routine',vi:'Lịch tập của tôi'},day:1,theme:'custom',ids,targets:Object.fromEntries(ids.map(id=>[id,{sets:3,min:8,max:12,rpe:8,rest:90,perSide:false}]))}]};
  const url=URL.createObjectURL(new Blob([JSON.stringify(template,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='fitspace-routine-template.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importHistory(file) {
  try {
    const incoming=readHistoryBackup(await file.text(),exercise);
    const merged=mergeHistory(data.history,incoming);
    if(merged===data.history) { flash('backupNoNew');return; }
    const previous=data.history;
    data.history=merged;
    try {store();} catch(error) {data.history=previous;throw error;}
    render();
    flash('backupImported');
  } catch {flash('backupFailed');}
}
function setOfflineReady() {
  if(!navigator.serviceWorker?.controller) return;
  offlineReady=true;
  document.querySelectorAll('[data-offline-status]').forEach(node=>node.textContent=t('offline'));
}
function modal(title,content) {
  stopAnimation?.();
  panel.innerHTML=`<div class="dialog-head"><h2>${safe(title)}</h2><button aria-label="${t('close')}" data-action="close">×</button></div>${content}`;
  if (!panel.open) panel.showModal();
}
const helpControl=(id,label)=>`<button type="button" class="help-info outline" data-help-topic="${id}">${label??(lang==='vi'?'Giải thích':'Explain')}</button>`;
function helpPreview(route,selector,fallback) {
  const fixture=document.createElement('template');
  let source;
  if(fallback==='set'||fallback==='timer') {
    fixture.innerHTML=renderSet('bench',{weight:20,reps:8,rpe:7,kind:'working'},0,undefined,
      {effortMode:'rpe'},{loadMode:'external',measure:'reps'});
    source=fixture.content.firstElementChild;
  } else if(fallback==='meal') {
    const sample={name:lang==='vi'?'Cơm trắng':'Cooked rice',amount:150,unit:'g',servingGrams:150};
    fixture.innerHTML=mealPortionFields(nutritionText[lang],lang,sample,sample,null);
    source=fixture.content.firstElementChild;
  } else if(fallback==='routine') {
    fixture.innerHTML=routineFormMarkup(null);
    source=fixture.content.firstElementChild;
  } else {
    source=tab===route?document.querySelector('#main '+selector):null;
    if(!source&&['workouts','exercises','progress','profile'].includes(route)) {
      fixture.innerHTML=({workouts:renderWorkouts,exercises:renderLibrary,progress:renderProgress,profile:renderProfile})[route]();
      source=fixture.content.querySelector(selector);
    }
  }
  if(!source)return null;
  const clone=source.cloneNode(true),nodes=[clone,...clone.querySelectorAll('*')];
  for(const node of nodes) {
    if(node.matches('video,audio,iframe,img,script,link,style,input[type=file]')){node.remove();continue;}
    for(const attr of [...node.attributes])
      if(attr.name==='id'||attr.name==='name'||attr.name==='form'||attr.name==='href'||attr.name==='for'||attr.name.startsWith('data-')||attr.name.startsWith('on'))
        node.removeAttribute(attr.name);
    if(node.matches('button')){node.type='button';node.disabled=true;}
    if(node.matches('a'))node.removeAttribute('tabindex');
    if(node.matches('form'))node.onsubmit=event=>event.preventDefault();
  }
  return clone;
}
function openHelp(initial) {
  const focused=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.className='help-dialog';
  dialog.setAttribute('aria-label',helpTitle(lang));
  const close=document.createElement('button');
  close.type='button';close.className='outline';close.textContent=t('close');close.onclick=()=>dialog.close();
  const content=document.createElement('section');
  dialog.append(close,content);document.body.append(dialog);
  dialog.addEventListener('close',()=>{
    dialog.remove();
    if(focused?.isConnected)focused.focus();
  },{once:true});
  dialog.showModal();
  mountHelp(content,{lang,initial,navigate,demo:helpPreview,close:()=>{dialog.close();if(panel.open)panel.close();}});
}
function sharedRoutines() {
  return routineSharingUI({
    lang,modal,find:exercise,starters:pplUlPresets,scope:currentScope,
    signIn(id){
      if(id) {
        const url=new URL(location.href);
        url.searchParams.set('routine',id);url.hash='profile';
        window.history.replaceState(null,'',url);
      }
      panel.close();navigate('profile');
    },
    addRoutine(routine,id,version) {
      if(!currentScope())throw Error('signin');
      const sharedId='shared-'+id+'-v'+version;
      if(data.routines.some(item=>item.id===sharedId))return false;
      if(routine.ids.some(id=>!exercise(id)))throw Error('unknown');
      const [imported]=readRoutineImport({format:'fitspace-routine',version:1,routines:[routine]},exercise);
      data.routines.push({...imported,id:sharedId});
      try{store();scheduleAccountSync();}
      catch(error){data.routines.pop();throw error;}
      render();
      return true;
    },
  });
}
function adaptiveEquipmentDefaults() {
  const saved=data.adaptivePreferences?.availableEquipment;
  if(Array.isArray(saved)&&saved.length) return saved.filter(item=>supportedEquipment.includes(item));
  const preset=onboardingPreferences?.equipment;
  if(preset==='bodyweight') return ['bodyweight'];
  if(['dumbbells','homeMix'].includes(preset)) return ['dumbbell','bodyweight'];
  return [...supportedEquipment];
}
function adaptiveDefaultMinutes() {
  const saved=Number(data.adaptivePreferences?.minutes??onboardingPreferences?.duration??45);
  return [15,20,30,45,60,90].reduce((nearest,value)=>Math.abs(value-saved)<Math.abs(nearest-saved)?value:nearest,45);
}
function adaptiveChoiceIds(item,equipment) {
  const candidates=allExercises().filter(candidate=>equipment.includes(candidate.equipment)&&candidate.group===item.exercise.group);
  const score=candidate=>candidate.id===item.id?1000:(candidate.movementPattern===item.exercise.movementPattern?30:0)+candidate.primary.filter(muscle=>item.exercise.primary.includes(muscle)).length*10+candidate.secondary.filter(muscle=>item.exercise.primary.includes(muscle)).length*2;
  return [...new Set([item.id,...(item.listedAlternatives??[]),...candidates.sort((a,b)=>score(b)-score(a)).map(candidate=>candidate.id)])]
    .filter(id=>{const candidate=exercise(id);return candidate&&equipment.includes(candidate.equipment)&&(candidate.id===item.id||candidate.group===item.exercise.group);}).slice(0,16);
}
function adaptiveValues(form) {
  const values=new FormData(form);
  return {minutes:Number(values.get('minutes')),location:values.get('location'),intensity:values.get('intensity'),fatigue:values.get('fatigue'),soreness:values.get('soreness'),availableEquipment:values.getAll('availableEquipment')};
}
function adaptiveRows() {
  const state=adaptiveState;if(!state) return [];
  return [...panel.querySelectorAll('[data-adaptive-row]')].flatMap((row,index)=>{
    const generated=state.result.items[index];
    if(!generated) return [];
    const include=row.querySelector('[data-adaptive-include]');
    if(include&&!include.checked) return [];
    const id=state.editing?row.querySelector('[data-adaptive-exercise]')?.value??generated.id:generated.id;
    const move=exercise(id);if(!move)return [];
    const sets=state.editing?Number(row.querySelector('[data-adaptive-sets]')?.value??generated.sets):generated.sets;
    const target={...generated.target,sets:Math.max(1,Math.min(10,Math.floor(sets)||1)),equipment:move.equipment,measure:move.measure,loadMode:move.loadMode,alternatives:(move.alternatives??[]).filter(alt=>state.inputs.availableEquipment.includes(alt.equipment??exercise(alt.id)?.equipment))};
    return [{...generated,id,exercise:move,target,sets:target.sets}];
  });
}
function updateAdaptiveEstimate() {
  const state=adaptiveState;if(!state)return;
  const items=adaptiveRows(),minutes=estimateAdaptiveDuration(items,data.history,state.inputs.location),timeNode=panel.querySelector('#adaptive-estimate'),warning=panel.querySelector('#adaptive-over-budget'),accept=panel.querySelector('[data-action="adaptiveAccept"]');
  if(timeNode) timeNode.textContent=`${minutes} ${t('minutes')}`;
  if(warning) warning.hidden=minutes<=state.inputs.minutes;
  if(accept) accept.disabled=!items.length;
}
function renderAdaptiveModal() {
  const state=adaptiveState,routine=data.routines.find(item=>item.id===state?.routineId);
  if(!state||!routine) return;
  state.result=generateAdaptiveWorkout(routine,allExercises(),state.inputs,data.history);
  const result=state.result,selected=new Set(state.inputs.availableEquipment);
  const timeChoices=[15,20,30,45,60,90].map(value=>`<option value="${value}" ${state.inputs.minutes===value?'selected':''}>${t('adaptiveMinutes'+value)}</option>`).join('');
  const equipmentFields=supportedEquipment.map(value=>`<label class="adaptive-equipment-chip"><input class="adaptive-setting" type="checkbox" name="availableEquipment" value="${value}" ${selected.has(value)?'checked':''}>${t(value)}</label>`).join('');
  const selector=(field,label,value,items)=>`<label>${t(label)}<select name="${field}" class="adaptive-setting">${items.map(([key,text])=>`<option value="${key}" ${String(value)===String(key)?'selected':''}>${t(text)}</option>`).join('')}</select></label>`;
  const rows=result.items.map((item,index)=>{
    const edit=state.edits[item.fromId]??{};
    const id=edit.id&&exercise(edit.id)&&state.inputs.availableEquipment.includes(exercise(edit.id).equipment)?edit.id:item.id;
    const sets=Math.max(1,Math.min(10,Number(edit.sets)||item.sets));
    const choices=adaptiveChoiceIds(item,state.inputs.availableEquipment).map(choice=>`<option value="${choice}" ${choice===id?'selected':''}>${safe(exerciseName(choice))} · ${t(exercise(choice).equipment)}</option>`).join('');
    const reasonKeys=item.changes.map(reason=>t(reason==='equipment_unavailable'?'adaptiveSwapReason':reason==='time_sets'?'adaptiveTimeSetsReason':reason==='self_reported_readiness'?'adaptiveReadinessReason':'adaptiveIntensityReason'));
    return `<li class="adaptive-row" data-adaptive-row="${index}"><label class="adaptive-include-wrap" ${state.editing?'':'hidden'}><input type="checkbox" data-adaptive-include checked aria-label="${t('adaptiveSelectExercises')}"></label><div class="adaptive-row-main"><strong>${safe(exerciseName(id))}</strong><small>${sets} ${t('sets')} · RPE ≤ ${num(item.target.rpe)} · ${t(item.exercise.group)}</small>${item.fromId!==id?`<small>${t('plannedExercise')}: ${safe(exerciseName(item.fromId))}</small>`:''}<small>${performanceForUI(id)}</small>${reasonKeys.map(reason=>`<small class="adaptive-reason">${reason}</small>`).join('')}</div><div class="adaptive-row-edit" ${state.editing?'':'hidden'}><label>${t('exercise')}<select data-adaptive-exercise>${choices}</select></label><label>${t('adaptiveSets')}<input data-adaptive-sets type="number" min="1" max="10" step="1" value="${sets}"></label></div></li>`;
  }).join('');
  const changeKeys=[...new Map(result.changes.map(change=>[`${change.type}:${change.fromId}:${change.toId??''}:${change.reason}`,change])).values()];
  const changes=changeKeys.map(change=>{
    const reason=change.reason==='equipment_unavailable'?t('adaptiveSwapReason'):change.reason==='time_priority'?t('adaptiveTimeRemoveReason'):change.reason==='self_reported_readiness'?t('adaptiveReadinessReason'):change.reason==='intensity_preference'?t('adaptiveIntensityReason'):change.reason==='time_sets'?t('adaptiveTimeSetsReason'):change.reason==='duplicate_swap'?t('adaptiveDuplicateReason'):t('adaptiveUnavailableReason');
    const movement=change.type==='swap'?`${safe(exerciseName(change.fromId))} → ${safe(exerciseName(change.toId))} · `:change.type==='remove'?`${safe(exerciseName(change.fromId))} · `:'';
    return `<li>${movement}${reason}</li>`;
  }).join('');
  const noExercises=result.error?`<p class="adaptive-warning">${t(result.error==='equipment'?'adaptiveNoCompatible':'adaptiveNoExercises')}</p>`:'';
  modal(t('adaptiveTitle'),`<form id="adaptive-form" class="adaptive-form">
    <p>${t('adaptiveIntro')}</p>
    <div class="adaptive-controls">${selector('minutes','adaptiveTime',state.inputs.minutes,[[15,'adaptiveMinutes15'],[20,'adaptiveMinutes20'],[30,'adaptiveMinutes30'],[45,'adaptiveMinutes45'],[60,'adaptiveMinutes60'],[90,'adaptiveMinutes90']])}${selector('location','adaptiveLocation',state.inputs.location,[['gym','adaptiveLocationGym'],['home','adaptiveLocationHome'],['outdoors','adaptiveLocationOutdoors'],['travel','adaptiveLocationTravel']])}${selector('intensity','adaptiveIntensity',state.inputs.intensity,[['easy','adaptiveEasy'],['moderate','adaptiveStandard'],['challenging','adaptiveChallenging']])}</div>
    <fieldset class="adaptive-equipment"><legend>${t('adaptiveEquipment')}</legend><div>${equipmentFields}</div></fieldset>
    <div class="adaptive-controls">${selector('fatigue','adaptiveFatigue',state.inputs.fatigue,[['','adaptiveNone'],['1','adaptiveLow'],['2','adaptiveLow'],['3','adaptiveModerate'],['4','adaptiveHigh'],['5','adaptiveVeryHigh']])}${selector('soreness','adaptiveSoreness',state.inputs.soreness,[['','adaptiveNone'],['1','adaptiveLow'],['2','adaptiveLow'],['3','adaptiveModerate'],['4','adaptiveHigh'],['5','adaptiveVeryHigh']])}</div>
    <small class="adaptive-readiness-note">${t('adaptiveReadinessNote')}</small>
    <section class="adaptive-preview"><div class="adaptive-summary"><strong>${t('adaptiveEstimate')}</strong><strong id="adaptive-estimate">${result.estimatedMinutes} ${t('minutes')}</strong></div><p id="adaptive-over-budget" class="adaptive-warning" ${result.overBudget?'':'hidden'}>${t('adaptiveOverBudget')}</p>${noExercises}
      <h3>${t('adaptiveSelectExercises')}</h3><ol>${rows}</ol><h3>${t('adaptiveChanges')}</h3>${changes?`<ul class="adaptive-change-list">${changes}</ul>`:`<p>${t('adaptivePreserved')}</p>`}</section>
    <p class="adaptive-customize-hint" ${state.editing?'':'hidden'}>${t('adaptiveCustomizeHint')}</p>
    <div class="adaptive-actions">${btn(state.editing?'adaptiveCustomizeDone':'adaptiveCustomize','adaptiveCustomize','outline')}${btn('adaptiveReject','adaptiveReject','outline')}${btn('adaptiveAccept','adaptiveAccept','accent','play')}</div>
  </form>`);
  const form=panel.querySelector('#adaptive-form');
  for(const input of form.querySelectorAll('.adaptive-setting')) input.classList.add('adaptive-setting');
  updateAdaptiveEstimate();
}
function performanceForUI(id) {
  const performance=data.history.filter(session=>(session.sets?.[id]??[]).some(set=>set.completed!==false&&(set.kind??'working')==='working'));
  const latest=performance.at(-1),sets=latest?.sets?.[id]?.filter(set=>set.completed!==false&&(set.kind??'working')==='working')??[];
  const item=exercise(id),load=['bodyweight','band'].includes(item?.loadMode)?loadModeLabel(item.loadMode):null;
  return sets.length?`${t('previousWorkout')}: ${sets.map(set=>`${load??`${num(set.weight)} kg`} × ${num(set.reps)}`).join(' · ')}`:t('noPreviousPerformance');
}
function openAdaptiveWorkout(routineId,minutes=adaptiveDefaultMinutes()) {
  if(data.active) {flash('sessionActive');return;}
  const routine=data.routines.find(item=>item.id===routineId);if(!routine)return;
  adaptiveState={routineId,editing:false,edits:{},inputs:{minutes,location:data.adaptivePreferences?.location??onboardingPreferences?.location??'gym',intensity:data.adaptivePreferences?.intensity??'moderate',fatigue:'',soreness:'',availableEquipment:adaptiveEquipmentDefaults()}};
  renderAdaptiveModal();
}
function acceptAdaptiveWorkout() {
  const state=adaptiveState;if(!state)return;
  const routine=data.routines.find(item=>item.id===state.routineId),items=adaptiveRows();
  if(!routine||!items.length){flash('adaptiveNoCompatible');return;}
  const ids=[],targets={},plannedByActual={};
  for(const item of items) {
    if(ids.includes(item.id)) continue;
    ids.push(item.id);targets[item.id]=item.target;
    if(item.fromId!==item.id) plannedByActual[item.id]=item.fromId;
  }
  const minutes=estimateAdaptiveDuration(items,data.history,state.inputs.location);
  const adapted={...routine,ids,targets,plannedByActual,adaptiveApplied:{minutes:state.inputs.minutes,estimatedMinutes:minutes,settings:{...state.inputs},changes:state.result.changes,customized:state.editing,createdAt:new Date().toISOString()}};
  data.adaptivePreferences={minutes:state.inputs.minutes,location:state.inputs.location,intensity:state.inputs.intensity,availableEquipment:state.inputs.availableEquipment};
  store();adaptiveState=null;start(routine.id,null,'gym',adapted);
}
const onboardDefaults={goal:'muscle',experience:'beginner',days:3,duration:45,location:'gym',equipment:'gym',preference:'noPreference',limitations:''};
function beginOnboarding(edit=false) {
  onboardingOpen=true;onboardingEdit=edit;onboardingStep=1;
  onboardingDraft={...onboardDefaults,...(onboardingPreferences??{})};
  renderOnboarding();
}
function onboardingSelect(key,label,choices) {
  return `<label class="onboarding-field">${t(label)}<select name="${key}" required>${choices.map(([value,text])=>`<option value="${value}" ${String(onboardingDraft[key])===String(value)?'selected':''}>${t(text)}</option>`).join('')}</select></label>`;
}
function routineTitleKey(split) {
  return {fullBody:'routineFullBody',upperLower:'routineUpperLower',pplUpperLower:'routinePplUl',pplTwice:'routinePplTwice'}[split];
}
function renderOnboarding() {
  if(!onboardingOpen||!onboardingDraft) return;
  const steps=['stepOne','stepTwo','stepThree','stepFour'];
  let content=`<div class="onboarding-language"><span>${t('language')}</span>${switcher()}</div>
    <p class="onboarding-intro">${t('onboardingIntro')}</p>
    <div class="onboarding-progress" aria-label="${t('onboardingStep')} ${onboardingStep} ${t('onboardingOf')} 4">${steps.map((_,index)=>`<i class="${index<onboardingStep?'current':''}"></i>`).join('')}<span>${t('onboardingStep')} ${onboardingStep} ${t('onboardingOf')} 4 · ${t(steps[onboardingStep-1])}</span></div>`;
  if(onboardingStep===1) content+=`<form id="onboarding-form"><div class="onboarding-grid">
      ${onboardingSelect('goal','goalQuestion',[['muscle','goalMuscle'],['strength','goalStrength'],['fitness','goalFitness'],['weight','goalWeight']])}
      ${onboardingSelect('experience','experienceQuestion',[['beginner','experienceBeginner'],['intermediate','experienceIntermediate'],['advanced','experienceAdvanced']])}
    </div><div class="onboarding-actions"><button class="accent" type="submit">${t('next')}</button></div></form>
    <div class="onboarding-quick-actions"><button class="account-link" data-action="onboardingCreate">${t('createOwn')}</button><button class="account-link" data-action="onboardingImport">${t('importRoutine')}</button><button class="account-link" data-action="onboardingTemplate">${t('downloadRoutineTemplate')}</button></div>
    <input id="onboarding-file" type="file" accept="application/json,.json" hidden>`;
  if(onboardingStep===2) content+=`<form id="onboarding-form"><div class="onboarding-grid">
      ${onboardingSelect('days','daysQuestion',[[2,'days2'],[3,'days3'],[4,'days4'],[5,'days5'],[6,'days6']].map(([value,label])=>[String(value),label]))}
      ${onboardingSelect('duration','durationQuestion',[[30,'duration30'],[45,'duration45'],[60,'duration60'],[75,'duration75']])}
      ${onboardingSelect('location','locationQuestion',[['gym','locationGym'],['home','locationHome'],['outdoor','locationOutdoor']])}
    </div><div class="onboarding-actions"><button class="outline" type="button" data-action="onboardingBack">${t('back')}</button><button class="accent" type="submit">${t('next')}</button></div></form>`;
  if(onboardingStep===3) content+=`<form id="onboarding-form"><div class="onboarding-grid">
      ${onboardingSelect('equipment','equipmentQuestion',[['gym','equipmentGym'],['dumbbells','equipmentDumbbells'],['bodyweight','equipmentBodyweight'],['homeMix','equipmentHomeMix']])}
      ${onboardingSelect('preference','movementQuestion',[['noPreference','preferenceNone'],['preferMachines','preferenceMachines'],['avoidBarbell','preferenceAvoidBarbell']])}
    </div><label class="onboarding-field onboarding-notes">${t('limitationsQuestion')}<textarea name="limitations" maxlength="240" rows="3" placeholder="${t('limitationsPlaceholder')}">${safe(onboardingDraft.limitations)}</textarea></label>
    <div class="onboarding-actions"><button class="outline" type="button" data-action="onboardingBack">${t('back')}</button><button class="accent" type="submit">${t('next')}</button></div></form>`;
  if(onboardingStep===4) {
    const split=recommendSplit(onboardingDraft);
    const routines=buildStarterRoutines(onboardingDraft,exercise);
    content+=`<section class="onboarding-recommendation"><p class="eyebrow">${t('recommendation')}</p><h3>${t(routineTitleKey(split))}</h3>
      <p>${t(recommendationReason(split,onboardingDraft.experience))}</p>
      <h4>${t('planIncludes')}</h4><ul>${routines.map(routine=>`<li><strong>${safe(routine.names[lang])}</strong><span>${weekday(routine.day,'short')} · ${routine.ids.length} ${t('routineCount')}</span></li>`).join('')}</ul>
      <small>${t('planEditable')}</small>
    </section><p class="onboarding-account-note">${t('accountOptional')}</p>
    <div class="onboarding-actions onboarding-final-actions"><button class="outline" type="button" data-action="onboardingBack">${t('back')}</button>
      ${onboardingEdit?`<button class="outline" type="button" data-action="onboardingSave">${t('savePreferences')}</button><button class="accent" type="button" data-action="onboardingSaveAdd">${t('saveAndAddPlan')}</button>`:`<button class="accent" type="button" data-action="onboardingUse">${t('usePlan')}</button>`}</div>`;
  }
  if(onboardingStep<4) content+=`<button class="onboarding-skip" type="button" data-action="onboardingSkip">${t('skipQuestionnaire')}</button><p class="onboarding-account-note">${t('accountOptional')}</p>`;
  modal(t('onboarding'),content+helpControl('onboarding',helpTitle(lang)));
}
function saveOnboarding(skipped=false) {
  onboardingPreferences={...onboardingDraft,skipped,completedAt:new Date().toISOString()};
  localStorage.setItem(onboardingStorageKey,JSON.stringify(onboardingPreferences));
  scheduleAccountSync();
}
function applyStarterPlan() {
  const routines=buildStarterRoutines(onboardingDraft,exercise);
  const untouched=!data.history.length&&!data.active&&isUntouchedDefaultRoutines();
  data.routines=untouched?routines:[...data.routines,...routines];
  store();
}
function isUntouchedDefaultRoutines() {
  return data.routines.length===pplUlPresets.length&&data.routines.every((routine,index)=>{
    const preset=pplUlPresets[index];
    return routine.id===preset.id&&routine.day===preset.day&&routine.theme===preset.theme&&JSON.stringify(routine.ids)===JSON.stringify(preset.ids)&&JSON.stringify(routine.targets)===JSON.stringify(preset.targets)&&JSON.stringify(routine.names)===JSON.stringify(preset.names);
  });
}
function finishOnboarding({addPlan=false,skipped=false,create=false}={}) {
  saveOnboarding(skipped);
  if(addPlan) applyStarterPlan();
  onboardingOpen=false;
  if(panel.open) panel.close();
  render();
  if(create) formRoutine();
}
const routineFields = [
  ['sets','sets',1,30,1],['min','minReps',1,999,1],['max','maxReps',1,999,1],
  ['rpe','rpe',1,10,.5],['rest','timerSeconds',5,600,1],
];
function routineExerciseRow(id,target={}) {
  const defaults={sets:3,min:8,max:12,rpe:8,rest:data.rest};
  const title=exercise(id)[lang][0];
  return `<li class="routine-exercise" data-routine-exercise="${id}">
    <div class="routine-exercise-heading"><strong>${safe(title)}</strong><div class="routine-order">
      <button type="button" data-action="routineUp:${id}" aria-label="${t('moveUp')}: ${safe(title)}">↑</button>
      <button type="button" data-action="routineDown:${id}" aria-label="${t('moveDown')}: ${safe(title)}">↓</button>
      <button type="button" data-action="routineRemove:${id}" aria-label="${t('removeExercise')}: ${safe(title)}">×</button>
    </div></div>
    <div class="routine-targets">${routineFields.map(([key,label,min,max,step])=>`<label>${t(label)}
      <input name="${id}:${key}" type="number" required min="${min}" max="${max}" step="${step}" value="${target[key]??defaults[key]}">
    </label>`).join('')}</div>
    <label class="check"><input type="checkbox" name="${id}:perSide" ${target.perSide?'checked':''}>${t('repsPerSide')}</label>
  </li>`;
}
function refreshRoutinePicker() {
  const list=$('#routine-order');
  const rows=[...list.children];
  const used=new Set(rows.map(row=>row.dataset.routineExercise));
  const terms=normalize($('#routine-search').value).trim().split(/\s+/).filter(Boolean);
  const available=allExercises().filter(item=>!used.has(item.id)
    && terms.every(term=>normalize(item.en[0]+' '+item.vi[0]).includes(term)));
  const select=$('#routine-picker');
  const selected=select.value;
  select.innerHTML=available.length
    ? available.map(item=>`<option value="${item.id}">${safe(item[lang][0])}</option>`).join('')
    : `<option value="">${t('emptySearch')}</option>`;
  if(available.some(item=>item.id===selected)) select.value=selected;
  $('[data-action="routineAdd"]').disabled=!available.length;
  rows.forEach((row,index)=>{
    row.querySelector('[data-action^="routineUp:"]').disabled=index===0;
    row.querySelector('[data-action^="routineDown:"]').disabled=index===rows.length-1;
  });
}
function routineFormMarkup(routine) {
  return `<form id="routine-form" data-id="${routine?.id??''}">
    <label>${t('name')}<input name="name" required maxlength="70" value="${safe(routine?name(routine):'')}"></label>
    <label>${t('schedule')}<select name="day"><option value="">${t('unscheduled')}</option>
      ${weekDays.map(day=>`<option value="${day}" ${routine?.day===day?'selected':''}>${weekday(day)}</option>`).join('')}
    </select></label>
    <fieldset><legend>${t('selectExercises')}</legend>
      <label>${t('search')}<input id="routine-search" type="search" placeholder="${t('search')}"></label>
      <div class="routine-picker"><select id="routine-picker" aria-label="${t('selectExercises')}"></select>
      ${btn('addExercise','routineAdd','outline','plus')}</div>
      <ol id="routine-order">${(routine?.ids ?? []).filter(id=>exercise(id)).map(id=>routineExerciseRow(id,routine.targets?.[id])).join('')}</ol>
    </fieldset>
    <div class="form-actions">${routine?btn('remove','delete:'+routine.id,'outline'):btn('cancel','close','outline')}
    <button class="accent">${t('save')}</button></div>
  </form>`;
}
function formRoutine(routine) {
  modal(t(routine?'edit':'newRoutine'),routineFormMarkup(routine));
  refreshRoutinePicker();
}
function exerciseModal(id, useBuiltIn = false) {
  const e=exercise(id);
  if(!e) return;
  data.recentExercises=[id,...(data.recentExercises??[]).filter(value=>value!==id)].slice(0,12);store();
  const view=e.primary.some(key=>['lats','trap','ham','glutes','erectors'].includes(key))?'rear':'front';
  const [title,steps,breathing,mistakes]=e[lang];
  const candidate=useBuiltIn ? null : gymVisualMedia[id];
  const localMedia=typeof candidate?.file==='string'&&!candidate.file.startsWith('/')&&!candidate.file.includes('..')&&!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(candidate.file);
  const media=candidate?.license&&localMedia?candidate:null;
  const canvas=!media && Object.hasOwn(motionProfiles,id);
  const video=media?.type==='video';
  let movement='';
  if(media) {
    const file=safe(media.file);
    const label=safe(t('animation')+' · '+title);
    const player=video
      ? `<video src="${file}" aria-label="${label}" playsinline muted loop preload="metadata"></video>`
      : `<img src="${file}" alt="${label}">`;
    movement=`<div class="movement gymvisual">${player}<small>${safe(media.licenseLabel??t('licensedMedia'))}</small></div>`;
  } else if(canvas) {
    movement=`<div class="movement"><canvas width="240" height="180" role="img" aria-label="${t('animation')}"></canvas><small>${t('movementSchematic')}</small></div>`;
  }
  const legend = (label,items) => items.length ? `<span class="${label}-legend"><i></i><strong>${t(label)}</strong> · ${items.map(t).join(', ')}</span>`:'';
  const controls=video || canvas ? btn('play','play','outline','play')+btn('slow','speed','outline') : '';
  const performance=exercisePerformance(id),last=performance.last,date=performance.latest?.date??performance.latest?.completedAt?.slice(0,10);
  const performanceText=last?`${['bodyweight','band'].includes(e.loadMode)?loadModeLabel(e.loadMode):`${num(last.weight)} kg`} × ${num(last.reps)} ${t(e.measure==='seconds'?'seconds':'reps')} · ${date?fmtDate(parseDate(date),{dateStyle:'medium'}):t('recentWorkout')} · ${performance.sets.length} ${t('sets')}`:t('noExerciseHistory');
  const alternatives=(e.alternatives??[]).map(({id:altId})=>exercise(altId)).filter(Boolean);
  modal(title,`<div class="viewer" data-id="${id}" data-play="false" data-speed="1" data-view="${view}">
    <div class="viewer-grid ${movement?'':'map-only'}"><div id="map">${muscleMap(view,e,t)}</div>${movement}</div>
    <div class="viewer-controls">${btn('front','view:front','outline')}${btn('rear','view:rear','outline')}${controls}</div>
    <div id="muscle-label" aria-live="polite"></div><div class="legend">${legend('primary',e.primary)}${legend('secondary',e.secondary)}</div>
    </div><div class="exercise-detail-meta"><span>${t(e.group)}</span><span>${t(e.equipment)}</span><span>${t('pattern_'+e.movementPattern)}</span><span>${t('difficulty_'+e.difficulty)}</span>${e.custom?`<span>${t('customExercise')}</span>`:''}<button type="button" class="outline favorite-toggle" data-action="favorite:${id}" aria-label="${t(isExerciseFavorite(id)?'removeFavorite':'addFavorite')}" aria-pressed="${isExerciseFavorite(id)}">${isExerciseFavorite(id)?'★':'☆'} ${t(isExerciseFavorite(id)?'removeFavorite':'addFavorite')}</button></div>
    <section class="exercise-performance"><h3>${t('performanceHistory')}</h3><p>${performanceText}</p><small>${performance.count} ${t('sessions')} · ${t('historyIsPersonal')}</small></section>
    ${alternatives.length?`<section class="exercise-alternatives"><h3>${t('alternatives')}</h3><div>${alternatives.map(item=>btn(item[lang][0],'exercise:'+item.id,'outline')).join('')}</div></section>`:''}
    <div class="guide"><h3>${t('steps')}</h3><ol>${steps.map(step=>`<li>${safe(step)}</li>`).join('')}</ol>
    ${breathing?`<h3>${t('breathing')}</h3><p>${safe(breathing)}</p>`:''}${mistakes?`<h3>${t('mistakes')}</h3><p>${safe(mistakes)}</p>`:''}</div>`);
  panel.querySelector(`[data-action="view:${view}"]`).setAttribute('aria-pressed','true');
  if(canvas) stopAnimation=move(panel.querySelector('canvas'),e);
  if(media) {
    const element=panel.querySelector('.gymvisual video,.gymvisual img');
    element.addEventListener('error',()=>{
      if(!panel.open || !element.isConnected) return;
      exerciseModal(id,true);
      flash('mediaUnavailable');
    },{once:true});
  }
}
function installModal() {
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const android=/Android/.test(navigator.userAgent);
  const keys=ios?['ios1','ios2','ios3']:android?['android1','android2','android3']:['desktop1','desktop2'];
  modal(t('install'),`<p>${t('installText')}</p><ol class="install-steps">${keys.map(key=>`<li>${t(key)}</li>`).join('')}</ol>${installPrompt?btn('install','prompt','accent','install'):''}`);
}
function recoveryModal() {
  const options=(field,values)=>`<label>${t(field)}<select name="${field}" required><option value="" selected disabled>${t('choose')}</option>${values.map(value=>`<option value="${value}">${t(field+'_'+value)}</option>`).join('')}</select></label>`;
  modal(t('recoveryCheckin'),`<form id="recovery-form" class="recovery-form">
    ${options('energy',['low','moderate','high'])}${options('sleep',['poor','fair','good'])}${options('soreness',['low','moderate','high'])}
    <label>${t('recoveryNote')}<input name="note" maxlength="140" placeholder="${t('recoveryNoteOptional')}"></label>
    <p>${t('recoverySelfReport')}</p><button class="accent" type="submit">${t('saveCheckin')}</button>
  </form>`);
  const saved=recoveryEntryForToday(data.recoveryCheckins,new Date());
  if(saved) for(const [field,value] of Object.entries(saved)) {
    if(field==='note') panel.querySelector('[name="note"]').value=value;
    else if(panel.querySelector(`[name="${field}"] option[value="${value}"]`)) panel.querySelector(`[name="${field}"]`).value=value;
  }
}
function flash(key) {
  const toast=$('#toast');
  (panel.open ? panel : document.body).append(toast);
  toast.textContent=t(key);toast.classList.add('visible');
  clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toast.classList.remove('visible'),3000);
}
function startRest(id,setId=null) {
  const Context=window.AudioContext||window.webkitAudioContext;
  if(Context) {
    try { audio??=new Context();audio.resume().catch(()=>{}); } catch {}
  }
  const target=data.active?.targets?.[id];
  const seconds=target?.rest_seconds ?? target?.rest ?? data.rest;
  data.deadline=Date.now()+seconds*1000;
  data.restSetId=setId;
  store();timerUpdate();
}
function toggleSet(target) {
  const [id,index]=target.dataset.complete.split(':');
  const set=data.active.sets[id][index];
  const row=target.closest('.lift-set');
  const inputs=[...row.querySelectorAll('[data-set]')];
  const validation=validateCompletedSet(set,data.active.effortMode);
  if(target.checked && (!validation.ok || inputs.some(input=>!input.checkValidity()))) {
    target.checked=false;
    flash(validation.field==='weight'?'setNeedsWeight':validation.field==='rpe'||validation.field==='rir'?'invalidEffort':'setNeedsReps');
    (inputs.find(input=>input.dataset.set.endsWith(':'+validation.field)) ?? inputs.find(input=>!input.checkValidity()) ?? inputs[0]).focus();
    return;
  }
  set.completed=target.checked;
  row.classList.toggle('set-completed',set.completed);
  const summary=$('#session-totals');
  if(summary) summary.textContent=sessionTotals(data.active);
  inputs.forEach(input=>input.readOnly=set.completed);
  if(set.completed) {
    set.setId??=crypto.randomUUID();
    startRest(id,set.setId);
  } else if(set.setId && data.restSetId===set.setId) {
    clearRest();
  } else store();
}
function clearRest() {
  data.deadline=0;
  data.restSetId=null;
  store();
  timerUpdate();
}
function timerUpdate() {
  const remaining=Math.ceil((data.deadline-Date.now())/1000);
  if (data.deadline && remaining<=0) {
    data.deadline=0;data.restSetId=null;store();flash('done');navigator.vibrate?.(250);
    if (audio?.state==='running') {
      const note=audio.createOscillator(), gain=audio.createGain();
      note.frequency.value=740;gain.gain.setValueAtTime(.13,audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.45);
      note.connect(gain).connect(audio.destination);note.start();note.stop(audio.currentTime+.45);
    }
  }
  const seconds=Math.max(0,remaining);
  const clock=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  const timer=$('#timer');
  const slot=$('#rest-timer-slot');
  const active=data.active,focus=active?.focusExercise??active?.ids?.[0];
  const adjust=active&&focus?`${btn('restDown','restAdjust:-15','outline')}${btn('restUp','restAdjust:15','outline')}`:'';
  const content=`<div class="rest-timer-inline">${icon('timer')}<div><small>${t('rest')}</small><strong class="rest-clock">${clock}</strong></div>${adjust}${btn('skip','skip','outline')}</div>`;
  const host=slot??timer;
  const isActive=host.dataset.active==='true';
  if(seconds&&!isActive) {host.dataset.active='true';host.innerHTML=slot?content:`<div class="floating">${content}</div>`;}
  else if(!seconds&&isActive) {host.dataset.active='false';host.replaceChildren();}
  const restClock=host.querySelector('.rest-clock');
  if(seconds&&restClock&&restClock.textContent!==clock) restClock.textContent=clock;
  if(slot) timer.replaceChildren();
  const workoutClock=$('#workout-clock');
  if(workoutClock&&active) {
    const elapsed=sessionDurationSeconds(active),value=`${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;
    if(workoutClock.textContent!==value) workoutClock.textContent=value;
  }
}
function navigate(route) {
  tab=route;
  if(location.hash!=='#'+route) location.hash=route;
  else render();
}
function start(id,minutes,equipment='gym',prepared=null) {
  const original=data.routines.find(r=>r.id===id);
  if (!original) return;
  if (!data.active) {
    let routine=prepared??original;
    if(minutes&&!prepared) {
      const adapted=adaptRoutine(original,equipment,exercise);
      if(!adapted.ids.length) return;
      const plan=quickWorkout(adapted,minutes,data.rest);
      const ids=plan.items.map(item=>item.id);
      const targets=Object.fromEntries(plan.items.map(({id,sets,rest})=>[id,{...adapted.targets?.[id],sets,rest}]));
      routine={...adapted,ids,targets,quickMinutes:minutes};
    }
    const active=createActiveWorkout(routine,data.history,{rest:data.rest,findExercise:exercise,progressionConfig:progressionConfig()});
    if(!active.ids.length) return;
    for(const exerciseId of active.ids) {
      const key=progressionKey(active.routineId,exerciseId),pending=data.pendingProgressions?.[key],rec=active.recommendations[exerciseId];
      if(pending&&pending.signature===rec?.signature) applyProgressionToSession(active,exerciseId,rec,pending);
      if(pending) delete data.pendingProgressions[key];
    }
    active.focusExercise=active.ids[0];
    data.active=active;data.deadline=0;data.restSetId=null;
    try {store();} catch {data.active=null;flash('sessionSaveFailed');return;}
  }
  if(panel.open) panel.close();
  sessionOpen=true;
  navigate('workouts');
}
function showQuickWorkout(id,minutes) {
  const routine=data.routines.find(item=>item.id===id);
  if(!routine || data.active) return;
  const adapted=adaptRoutine(routine,quickEquipment,exercise);
  const plan=quickWorkout(adapted,minutes,data.rest);
  modal(t('quickToday'),`<p><strong>${safe(name(routine))}</strong> · ${t('approxTime')} ${plan.estimated} ${t('minutes')}</p>
    <div class="session-actions">${[20,30,45,60].map(duration=>`<button class="outline" type="button" aria-pressed="${duration===minutes}" data-action="quickPlan:${id}:${duration}">${duration} ${t('minutes')}</button>`).join('')}</div>
    <label>${t('availableEquipment')}<select id="quick-equipment" data-routine="${id}" data-minutes="${minutes}">${options(['gym','dumbbell','home'],quickEquipment)}</select></label>
    <ol>${plan.items.map(item=>`<li>${exerciseName(item.id)} · ${item.sets} ${t('sets')}</li>`).join('')}</ol>
    <p>${t('quickHint')}</p>${plan.items.length?btn('start','quickStart:'+id+':'+minutes,'accent','play'):`<p>${t('noGearMatch')}</p>`}`);
}
function showSwap(id,filter='') {
  const session=data.active;
  if(!session || hasEntries(session.sets[id])) {flash('swapLogged');return;}
  const choices=swapChoices(session,id);
  const equipment=[...new Set(choices.map(choice=>exercise(choice.id).equipment))];
  modal(t('swap'),`<label>${t('allEquipment')}<select id="swap-equipment" data-source="${id}">
    <option value="">${t('allEquipment')}</option>${options(equipment,filter)}
    </select></label><div class="picker">${choices.filter(choice=>!filter||exercise(choice.id).equipment===filter).map(choice=>{
      const alternate=exercise(choice.id);
      return `<button class="outline" data-action="applySwap:${id}:${choice.id}">${safe(alternate[lang][0])} · ${t(alternate.equipment)}${previousExercise(choice.id,true)}</button>`;
    }).join('')}</div>`);
}
function sessionExerciseResults(query='') {
  const terms=normalize(query).trim().split(/\s+/).filter(Boolean);
  const choices=allExercises().filter(item=>!data.active.ids.includes(item.id)
    &&terms.every(term=>normalize([item.en[0],item.vi[0],item.equipment,item.group,...item.primary,...item.secondary].join(' ')).includes(term)));
  const list=choices.map(item=>`<button class="outline add-exercise-choice" data-action="addSessionExercise:${item.id}"><strong>${safe(item[lang][0])}</strong><small>${t(item.group)} · ${t(item.equipment)}</small></button>`).join('');
  return list||`<p>${t('emptySearch')}</p>`;
}
function showAddSessionExercise(query='') {
  modal(t('addExercise'),`<label class="search add-exercise-search">${icon('search')}<input id="session-exercise-search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${safe(query)}"></label>
    <div id="session-exercise-results" class="picker">${sessionExerciseResults(query)}</div>`);
}
window.addEventListener('storage',event=>{
  if(event.key==='fitspace-account-scope')location.reload();
});
window.addEventListener('hashchange',()=>{
  tab=validRoute(location.hash.slice(1))?location.hash.slice(1):'workouts';
  render();window.scrollTo({top:0});
});
panel.addEventListener('close',()=>{
  if(panel.open) return;
  adaptiveState=null;
  if(onboardingOpen) onboardingOpen=false;
  stopAnimation?.();
  panel.querySelector('video')?.pause();
});
panel.addEventListener('click',event=>{if(event.target===panel) panel.close()});
document.addEventListener('click',async event=>{
  const topic=event.target.closest('[data-help-topic]')?.dataset.helpTopic;
  if(topic){event.preventDefault();openHelp(topic);return;}
  const libraryViewChoice=event.target.closest('[data-library-view]')?.dataset.libraryView;
  if(libraryViewChoice&&['front','rear'].includes(libraryViewChoice)) {
    libraryView=libraryViewChoice;$('#library-map').innerHTML=muscleMap(libraryView,{primary:filters.muscles,secondary:[]},t);return;
  }
  const libraryFilter=event.target.closest('[data-library-filter]')?.dataset.libraryFilter;
  if(libraryFilter) {
    const [kind,key]=libraryFilter.split(':'),list=filters[kind==='muscle'?'muscles':kind];
    filters[kind==='muscle'?'muscles':kind]=list.includes(key)?list.filter(value=>value!==key):[...list,key];
    render();return;
  }
  const themeChoice=event.target.closest('[data-theme-select]')?.dataset.themeSelect;
  if(themeChoice&&['light','dark'].includes(themeChoice)) {
    theme=themeChoice;localStorage.setItem('fitspace-theme',JSON.stringify(theme));scheduleAccountSync();applyTheme();render();return;
  }
  const language=event.target.closest('[data-lang]')?.dataset.lang;
  if (language) {
    lang=language;localStorage.setItem('fitspace-language',JSON.stringify(lang));scheduleAccountSync();
    $('#timer').dataset.active='false';render();if(onboardingOpen) renderOnboarding();return;
  }
  const target=event.target.closest('[data-action],[data-muscle]');
  if(!target) return;
  if(target.dataset.muscle) {
    const viewer=target.closest('.viewer');
    if(viewer) {const label=viewer.querySelector('#muscle-label');if(label) label.textContent=t(target.dataset.muscle);return;}
    if(muscleFilterKeys.includes(target.dataset.muscle)) {
      filters.muscles=filters.muscles.includes(target.dataset.muscle)?filters.muscles.filter(value=>value!==target.dataset.muscle):[...filters.muscles,target.dataset.muscle];
      render();return;
    }
    return;
  }
  const [action,id,index]=target.dataset.action.split(':');
  const viewer=panel.querySelector('.viewer');
  switch(action) {
    case 'newCustomExercise':createCustomExerciseModal();break;
    case 'favorite': {
      data.exerciseFavorites??=[];
      data.exerciseFavorites=data.exerciseFavorites.includes(id)?data.exerciseFavorites.filter(value=>value!==id):[...data.exerciseFavorites,id];
      store();
      if(panel.open) exerciseModal(id);else render();
      break;
    }
    case 'clearLibraryFilters':filters.query='';filters.muscles=[];filters.equipment=[];filters.difficulty=[];render();break;
    case 'editOnboarding':beginOnboarding(true);break;
    case 'onboardingBack':onboardingStep=Math.max(1,onboardingStep-1);renderOnboarding();break;
    case 'onboardingSkip':finishOnboarding({skipped:true});break;
    case 'onboardingCreate':finishOnboarding({skipped:true,create:true});break;
    case 'onboardingImport':$('#onboarding-file').click();break;
    case 'onboardingTemplate':downloadRoutineTemplate();break;
    case 'onboardingUse':finishOnboarding({addPlan:true});break;
    case 'onboardingSave':finishOnboarding();flash('preferencesSaved');break;
    case 'onboardingSaveAdd':finishOnboarding({addPlan:true});flash('preferencesSaved');break;
    case 'install': installModal();break;
    case 'adapt':openAdaptiveWorkout(id);break;
    case 'adaptSelected':openAdaptiveWorkout($('#adaptive-library-routine')?.value);break;
    case 'adaptiveCustomize':if(adaptiveState){adaptiveState.editing=!adaptiveState.editing;renderAdaptiveModal();}break;
    case 'adaptiveAccept':acceptAdaptiveWorkout();break;
    case 'adaptiveReject':adaptiveState=null;panel.close();break;
    case 'recovery':recoveryModal();break;
    case 'viewPlan':$('#routine-list')?.scrollIntoView({behavior:'smooth',block:'start'});break;
    case 'nutrition':navigate('nutrition');break;
    case 'discoverRoutines':sharedRoutines().open();break;
    case 'manageRoutines':sharedRoutines().open('mine');break;
    case 'shareRoutine': {
      const routine=data.routines.find(item=>item.id===id);
      if(routine)sharedRoutines().publish(routine);
      break;
    }
    case 'exportPersonalData': {
      const keys=['fitspace-data','fitspace-nutrition-v1','fitspace-onboarding-v1'];
      const values=Object.fromEntries(keys.map(key=>[key,read(scopedKey(key),null)]));
      const nutrition=values['fitspace-nutrition-v1'];
      if(nutrition?.meals)nutrition.meals=nutrition.meals.map(({photo,...meal})=>meal);
      const exported={format:'fitspace-personal-data',version:1,exportedAt:new Date().toISOString(),data:values};
      const url=URL.createObjectURL(new Blob([JSON.stringify(exported,null,2)],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='fitspace-personal-data.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),3000);
      break;
    }
    case 'reminderSettings':
      reminders.noteSettingsOpen();
      modal(reminderTitle(lang),'<div id="reminder-options"></div>');
      reminders.mountOptions($('#reminder-options'));
      break;
    case 'membership':
      modal('FITSPACE Free / Pro','<div id="membership-view"></div>');
      mountMembership($('#membership-view'),lang);
      break;
    case 'wrapped':
      modal('FITSPACE Wrapped','<div id="wrapped-recap"></div>');
      mountWrapped($('#wrapped-recap'),{history:data.history,find:exercise,goal:data.weeklyGoal??3,lang,label:t});
      break;
    case 'progressStart':navigate('workouts');break;
    case 'progressMetric':progressHistoryModal(t(({sessions:'sessions',external:'externalVolume',sets:'workingSets',duration:'trainingDuration',records:'records',exercise:'exerciseProgression'})[id]??'history'),progressSources(id));break;
    case 'progressExerciseMode':if(['load','reps'].includes(id)){progressExerciseMetric=id;render();}break;
    case 'progressMuscle':progressHistoryModal(`${t(id)} · ${t('history')}`,progressSources('muscle',id));break;
    case 'progressBodyHistory':progressBodyHistoryModal();break;
    case 'progressSession':progressSessionModal(target);break;
    case 'backupExport':exportHistory();break;
    case 'backupImport':$('#history-file').click();break;
    case 'resume':sessionOpen=true;render();break;
    case 'hideSession':sessionOpen=false;render();break;
    case 'progressionAccept':acceptProgression(id,index);break;
    case 'progressionEdit':editProgression(id,index);break;
    case 'progressionDismiss': {
      const found=progressionFor(id,index);if(!found||found.recommendation.status==='insufficient') break;
      const key=progressionKey(id,index);data.dismissedRecommendations??={};data.dismissedRecommendations[key]=found.recommendation.signature;
      if(data.pendingProgressions?.[key]?.signature===found.recommendation.signature) delete data.pendingProgressions[key];
      store();render();flash('progressionDismissed');break;
    }
    case 'addSessionExercise': {
      const next=addExerciseToSession(data.active,id,{findExercise:exercise,history:data.history,rest:data.rest,progressionConfig:progressionConfig()});
      if(next===data.active) break;
      data.active=next;store();panel.close();render();
      requestAnimationFrame(()=>$('#workout-exercise-'+id)?.scrollIntoView({behavior:'smooth',block:'start'}));
      break;
    }
    case 'moveExerciseUp':
    case 'moveExerciseDown': {
      const y=window.scrollY;
      data.active=reorderExercise(data.active,id,action==='moveExerciseUp'?-1:1);store();render();
      requestAnimationFrame(()=>window.scrollTo({top:y,behavior:'instant'}));
      break;
    }
    case 'addExercise':showAddSessionExercise();break;
    case 'prompt': {
      const prompt=installPrompt;
      if(prompt) { await prompt.prompt();installPrompt=null; }
      if(panel.open) panel.close();
      break;
    }
    case 'close':panel.close();break;
    case 'new':formRoutine();break;
    case 'edit':formRoutine(data.routines.find(r=>r.id===id));break;
    case 'routineAdd': {
      const selected=$('#routine-picker').value;
      if(!exercise(selected) || panel.querySelector(`[data-routine-exercise="${selected}"]`)) break;
      $('#routine-order').insertAdjacentHTML('beforeend',routineExerciseRow(selected));
      refreshRoutinePicker();
      break;
    }
    case 'routineUp':
    case 'routineDown':
    case 'routineRemove': {
      const row=target.closest('[data-routine-exercise]');
      if(action==='routineRemove') row.remove();
      else if(action==='routineUp' && row.previousElementSibling) row.previousElementSibling.before(row);
      else if(action==='routineDown' && row.nextElementSibling) row.nextElementSibling.after(row);
      refreshRoutinePicker();
      if(action!=='routineRemove' && target.disabled) row.querySelector('[data-action^="routineRemove:"]').focus();
      break;
    }
    case 'delete':
      if(confirm(t('deleteConfirm'))) {data.routines=data.routines.filter(r=>r.id!==id);store();panel.close();render();}
      break;
    case 'pickToday':
    case 'pick': {
      const options=action==='pickToday' ? data.routines.filter(r=>r.day===new Date().getDay()) : data.routines;
      if(!options.length) formRoutine();
      else modal(t(action==='pickToday'?'startToday':'start'),`<div class="picker">${options.map(r=>`<button class="outline" data-action="start:${r.id}">${safe(name(r))}</button>`).join('')}</div>`);
      break;
    }
    case 'start':start(id);break;
    case 'quickChoose': {
      quickEquipment='gym';
      const today=data.routines.filter(routine=>routine.day===new Date().getDay());
      if(today.length===1) showQuickWorkout(today[0].id,30);
      else if(today.length) modal(t('quickToday'),`<div class="picker">${today.map(r=>`<button class="outline" data-action="quickPlan:${r.id}:30">${safe(name(r))}</button>`).join('')}</div>`);
      break;
    }
    case 'quickPlan':if(['20','30','45','60'].includes(index)) showQuickWorkout(id,Number(index));break;
    case 'quickStart':if(['20','30','45','60'].includes(index)) start(id,Number(index),quickEquipment);break;
    case 'swap':showSwap(id);break;
    case 'applySwap': {
      const session=data.active;
      const choice=swapChoices(session,id).find(item=>item.id===index);
      if(!choice || hasEntries(session.sets[id])) break;
      const {id:replacement,...overrides}=choice;
      const target=session.targets[id];
      const {alternatives,...prescription}=target;
      const replacementExercise=exercise(replacement);
      const nextTarget={...prescription,...overrides,equipment:replacementExercise.equipment,measure:replacementExercise.measure,loadMode:replacementExercise.loadMode};
      const previous=latestComparableExercise(data.history,replacement,nextTarget);
      const prior=(previous?.sets?.[replacement]??[]).filter(set=>set.completed!==false&&setKind(set)==='working');
      const recommendation=recommendProgression(data.history,replacement,nextTarget,replacementExercise,progressionConfig());
      const last=prior.at(-1);
      const load=Number.isFinite(Number(last?.weight))?Number(last.weight):null;
      session.targets[replacement]={...nextTarget,alternatives:[...alternatives.filter(item=>item.id!==replacement),{id,min:target.min,max:target.max,perSide:target.perSide,rest:target.rest,rpe:target.rpe}]};
      session.recommendations??={};
      session.recommendations[replacement]=recommendation;
      delete session.targets[id];
      session.ids=session.ids.map(item=>item===id?replacement:item);
      if(session.focusExercise===id) session.focusExercise=replacement;
      session.plannedByActual??={};
      const plannedExerciseId=session.plannedByActual[id]??id;
      session.plannedByActual[replacement]=plannedExerciseId;
      delete session.plannedByActual[id];
      session.swapEvents??=[];
      session.swapEvents.push({plannedExerciseId,fromExerciseId:id,actualExerciseId:replacement,at:new Date().toISOString()});
      session.sets[replacement]=Array.from({length:nextTarget.sets??3},(_,position)=>{
        const from=prior[Math.min(position,Math.max(0,prior.length-1))];
        return {kind:'working',reps:from?.reps===undefined?'':String(from.reps),
          weight:load===null?(['bodyweight','band'].includes(nextTarget.loadMode)?'0':''):String(load),rpe:from?.rpe===undefined?'':String(from.rpe),rir:from?.rir===undefined?'':String(from.rir),completed:false};
      });
      delete session.sets[id];
      store();panel.close();render();
      break;
    }
    case 'exercise':exerciseModal(id);break;
    case 'view':
      viewer.dataset.view=id;
      $('#map').innerHTML=muscleMap(id,exercise(viewer.dataset.id),t);
      viewer.querySelectorAll('[data-action^="view:"]').forEach(button=>button.setAttribute('aria-pressed',String(button===target)));
      $('#muscle-label').textContent='';
      break;
    case 'play': {
      const video=viewer.querySelector('video');
      const playing=viewer.dataset.play!=='true';
      if(video) {
        if(playing) {
          try { await video.play(); }
          catch { if(video.isConnected) flash('mediaUnavailable');break; }
        } else video.pause();
      }
      viewer.dataset.play=String(playing);
      target.textContent=t(playing?'pause':'play');
      break;
    }
    case 'speed': {
      const slow=viewer.dataset.speed==='1';
      viewer.dataset.speed=slow?'.5':'1';
      const video=viewer.querySelector('video');
      if(video) video.playbackRate=Number(viewer.dataset.speed);
      target.textContent=t(slow?'normal':'slow');
      target.setAttribute('aria-pressed',String(slow));
      break;
    }
    case 'rest':startRest(id);break;
    case 'skip':clearRest();break;
    case 'restAdjust': {
      const focused=data.active?.focusExercise??data.active?.ids?.[0];
      if(!focused) break;
      const target=data.active.targets[focused]??(data.active.targets[focused]={rest:data.rest});
      target.rest=Math.max(15,Math.min(600,Number(target.rest??data.rest)+Number(id)));
      if(data.deadline>Date.now()) data.deadline=Date.now()+target.rest*1000;
      store();timerUpdate();
      break;
    }
    case 'extendRest':
      if(data.deadline>Date.now()) {data.deadline+=15000;store();timerUpdate();}
      break;
    case 'focusExercise':
      if(data.active?.ids.includes(id)) {data.active.focusExercise=id;store();render();}
      break;
    case 'editGoal':
      modal(t('weeklyGoal'),`<form id="weekly-goal"><label>${t('sessions')}<input type="number" name="goal" min="1" max="14" required value="${data.weeklyGoal??3}"></label><button class="accent">${t('save')}</button></form>`);
      break;
    case 'copyPrevious': {
      const previous=latestExercise(data.history,id);
      if(!previous || Boolean(previous.targets?.[id]?.perSide)!==Boolean(data.active.targets?.[id]?.perSide)) break;
      data.active.sets[id].filter(set=>!set.warmup).forEach((set,index)=>{
        const from=previous.sets[id][index];
        if(!set.completed && from) {
          if(set.reps==='') set.reps=String(from.reps);
          if(set.weight==='') set.weight=String(from.weight??'');
        }
      });
      store();render();break;
    }
    case 'applyLoad': {
      const recommendation=recommendProgression(data.history,id,data.active.targets?.[id],exercise(id),progressionConfig());
      if(recommendation.status==='insufficient'||recommendation.suggestedWeight===null) break;
      acceptProgression(data.active.routineId,id);break;
    }
    case 'addWarmup': {
      const sets=data.active.sets[id];
      const index=sets.findIndex(set=>setKind(set)!=='warmup');
      sets.splice(index<0?sets.length:index,0,blankSet('warmup'));
      store();render();break;
    }
    case 'addSet': {
      const target=data.active.targets[id]??{};
      const set=blankSet('working'),recommendation=data.active.recommendations?.[id];
      if(recommendation) {set.weight=String(recommendation.weight);set.reps=String(target.min??8);}
      data.active.sets[id].push(set);store();render();break;
    }
    case 'addDropSet': {
      const prior=data.active.sets[id].filter(set=>setKind(set)==='working').at(-1);
      data.active.sets[id].push({...blankSet('drop'),weight:prior?.weight??''});store();render();break;
    }
    case 'removeSet': {
      const [removed]=data.active.sets[id].splice(Number(index),1);
      if(removed?.setId && removed.setId===data.restSetId) clearRest();
      else store();
      render();break;
    }
    case 'discard':
      if(confirm(t('discardConfirm'))) {data.active=null;data.deadline=0;data.restSetId=null;store();render();}
      break;
  }
});
document.addEventListener('keydown',event=>{
  if(event.target.matches('[data-muscle]') && ['Enter',' '].includes(event.key)) {
    event.preventDefault();
    $('#muscle-label').textContent=t(event.target.dataset.muscle);
  }
});
document.addEventListener('input',event=>{
  const target=event.target;
  if(target.form?.id==='adaptive-form'&&target.dataset.adaptiveSets!==undefined) {
    const row=target.closest('[data-adaptive-row]'),index=Number(row?.dataset.adaptiveRow);
    const sourceId=adaptiveState.result.items[index]?.fromId;
    if(Number.isInteger(index)&&sourceId){adaptiveState.edits[sourceId]={...(adaptiveState.edits[sourceId]??{}),sets:target.value};updateAdaptiveEstimate();}
  }
  if(target.form?.id==='onboarding-form'&&target.name==='limitations') onboardingDraft.limitations=target.value;
  if(target.id==='routine-search') refreshRoutinePicker();
  if(target.id==='session-exercise-search') $('#session-exercise-results').innerHTML=sessionExerciseResults(target.value);
  if(target.id==='query') {filters.query=target.value;$('#exercise-results').innerHTML=exerciseResults();$('#library-shortcut-slot').innerHTML=libraryShortcuts();}
  if(target.dataset.set) {
    const [id,index,key]=target.dataset.set.split(':');
    data.active.sets[id][index][key]=target.value;store();
  }
});
document.addEventListener('change',async event=>{
  const target=event.target;
  if(target.id==='progress-range'&&['7','30','90','6m','1y','all'].includes(target.value)){progressRange=target.value;render();return;}
  if(target.id==='progress-exercise'){progressExerciseId=target.value;progressExerciseMetric='load';render();return;}
  if(target.id==='progress-body-metric'&&['weight','waist','chest','hips','arm','thigh'].includes(target.value)){progressBodyMetric=target.value;render();return;}
  if(target.form?.id==='adaptive-form') {
    if(target.classList.contains('adaptive-setting')) {adaptiveState.inputs=adaptiveValues(target.form);renderAdaptiveModal();return;}
    const row=target.closest('[data-adaptive-row]'),index=Number(row?.dataset.adaptiveRow);
    if(Number.isInteger(index)) {
      const sourceId=adaptiveState.result.items[index]?.fromId;
      if(!sourceId)return;
      const edits=adaptiveState.edits[sourceId]??{};
      if(target.matches('[data-adaptive-exercise]')) edits.id=target.value;
      adaptiveState.edits[sourceId]=edits;updateAdaptiveEstimate();
    }
  }
  if(target.form?.id==='onboarding-form'&&target.name) onboardingDraft[target.name]=['days','duration'].includes(target.name)?Number(target.value):target.value;
  if(target.id==='effort-mode'&&['rpe','rir'].includes(target.value)) {data.active.effortMode=target.value;store();render();}
  if(target.dataset.complete) toggleSet(target);
  if(target.id==='quick-equipment') {
    quickEquipment=target.value;
    showQuickWorkout(target.dataset.routine,Number(target.dataset.minutes));$('#quick-equipment')?.focus();
  }
  if(target.id==='session-exercise'&&data.active?.ids.includes(target.value)) {
    data.active.focusExercise=target.value;store();render();$('#session-exercise')?.focus();
  }
  if(target.id==='swap-equipment') {showSwap(target.dataset.source,target.value);$('#swap-equipment')?.focus();}
  if(target.id==='history-file' && target.files[0]) { const file=target.files[0];target.value='';void importHistory(file); }
  if(target.id==='onboarding-file' && target.files[0]) {
    const file=target.files[0];target.value='';
    try {
      const routines=readRoutineImport(await file.text(),exercise);
      data.routines.push(...routines);store();saveOnboarding(true);onboardingOpen=false;
      if(panel.open) panel.close();render();flash('routineImportSuccess');
    } catch {flash('routineImportFailed');}
  }
  if(['muscle','equipment'].includes(target.id)) {filters[target.id]=target.value;$('#exercise-results').innerHTML=exerciseResults();}
  if(target.id==='duration') {
    if (target.checkValidity() && target.value) {data.rest=Number(target.value);store();}
    else target.value=data.rest;
  }
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  if(form.id==='progress-body-entry') {
    const values=new FormData(form),measurements=Object.fromEntries(['waist','chest','hips','arm','thigh'].map(key=>[key,values.get(key)]));
    if(!form.checkValidity()||!saveProgressBodyEntry(values.get('date'),values.get('weight'),measurements)){flash('bodyEntryInvalid');return;}
    render();flash('bodyEntrySaved');return;
  }
  if(form.id==='custom-exercise-form') {
    if(!form.checkValidity()) {form.reportValidity();return;}
    const values=new FormData(form),alternatives=values.getAll('alternatives').map(id=>exercise(id)).filter(Boolean).map(item=>({id:item.id,equipment:item.equipment}));
    try {
      const custom=createCustomExercise({nameEn:values.get('nameEn'),nameVi:values.get('nameVi'),group:values.get('group'),equipment:values.get('equipment'),movementPattern:values.get('movementPattern'),difficulty:values.get('difficulty'),
        primary:values.getAll('primary'),secondary:values.getAll('secondary'),stepsEn:values.get('stepsEn'),stepsVi:values.get('stepsVi'),breathingEn:values.get('breathingEn'),breathingVi:values.get('breathingVi'),mistakesEn:values.get('mistakesEn'),mistakesVi:values.get('mistakesVi'),alternatives},undefined,allExercises());
      if(exercise(custom.id)) throw new TypeError('Exercise ID already exists.');
      data.customExercises=[...(data.customExercises??[]),custom];store();panel.close();render();flash('customExerciseSaved');
    } catch {flash('customExerciseInvalid');}
    return;
  }
  if(form.id==='onboarding-form') {
    for(const [key,value] of new FormData(form)) onboardingDraft[key]=['days','duration'].includes(key)?Number(value):value;
    onboardingStep=Math.min(4,onboardingStep+1);renderOnboarding();return;
  }
  if(form.id==='recovery-form') {
    const values=new FormData(form);
    data.recoveryCheckins??={};
    data.recoveryCheckins[localDate(new Date())]={energy:values.get('energy'),sleep:values.get('sleep'),soreness:values.get('soreness'),note:String(values.get('note')??'').trim(),updatedAt:new Date().toISOString()};
    store();panel.close();render();return;
  }
  if(form.id==='weekly-goal') {
    const goal=Number(new FormData(form).get('goal'));
    if(Number.isInteger(goal)&&goal>=1&&goal<=14) {data.weeklyGoal=goal;store();panel.close();render();}
    return;
  }
  if(form.id==='progression-config') {
    const values=new FormData(form),sessionsToProgress=Number(values.get('sessionsToProgress')),maxRpe=Number(values.get('maxRpe'));
    const increments=Object.fromEntries(['barbell','dumbbell','kettlebell','machine','cable'].map(gear=>[gear,Number(values.get('increment:'+gear))]));
    if(!form.checkValidity()||!Number.isInteger(sessionsToProgress)||sessionsToProgress<2||sessionsToProgress>4||maxRpe<5||maxRpe>10||Object.values(increments).some(value=>!Number.isFinite(value)||value<=0||value>25)) {
      flash('progressionConfigInvalid');return;
    }
    data.progressionConfig={...progressionConfig(),sessionsToProgress,maxRpe,increments};store();render();flash('progressionConfigSaved');return;
  }
  if(form.id==='progression-edit') {
    const routineId=form.dataset.routine,id=form.dataset.exercise,found=progressionFor(routineId,id);
    if(!found||found.recommendation.signature!==form.dataset.signature) {panel.close();render();flash('progressionStale');return;}
    const target=found.target,repsText=String(new FormData(form).get('reps')).trim(),parts=repsText.split(/[,\s/]+/).filter(Boolean).map(Number);
    const reps=parts.length===1?Array.from({length:target.sets},()=>parts[0]):parts;
    const weightElement=form.elements.namedItem('weight'),weight=weightElement?Number(weightElement.value):null;
    const maxSuggested=found.recommendation.measure==='seconds'?999:target.max;
    if(!form.checkValidity()||reps.length!==target.sets||reps.some(value=>!Number.isInteger(value)||value<target.min||value>maxSuggested)||weight!==null&&(!Number.isFinite(weight)||weight<0||weight>9999)) {
      flash('progressionEditInvalid');return;
    }
    acceptProgression(routineId,id,{reps,weight});panel.close();return;
  }
  if(form.id==='routine-form') {
    const entries=new FormData(form);
    const title=entries.get('name').trim();
    const ids=[...form.querySelectorAll('[data-routine-exercise]')].map(row=>row.dataset.routineExercise);
    if(!title||!ids.length) {flash('requireRoutine');return;}
    const old=data.routines.find(r=>r.id===form.dataset.id);
    const targets={};
    for(const id of ids) {
      const target=Object.fromEntries(routineFields.map(([key])=>[key,Number(entries.get(id+':'+key))]));
      if(target.min>target.max) {
        flash('repRangeError');
        form.elements.namedItem(id+':max').focus();
        return;
      }
      targets[id]={...target,perSide:entries.has(id+':perSide'),alternatives:old?.targets?.[id]?.alternatives??[]};
    }
    const day=entries.get('day');
    const routine={id:old?.id??crypto.randomUUID(),theme:old?.theme??'custom',name:title,day:day===''?null:Number(day),ids,targets};
    if(old?.names && title===name(old)) routine.names=old.names;
    if(old) data.routines[data.routines.indexOf(old)]=routine;
    else data.routines.push(routine);
    store();panel.close();render();
  }
  if(form.id==='workout-form') {
    const session=data.active,history=data.history;
    const result=completeWorkoutSession(session,history,{findExercise:exercise});
    if(!result.ok) {
      if(result.error==='invalid') {
        flash(result.invalid.field==='weight'?'setNeedsWeight':result.invalid.field==='rpe'||result.invalid.field==='rir'?'invalidEffort':'setNeedsReps');
        $(`[data-set="${result.invalid.exerciseId}:${result.invalid.index}:${result.invalid.field}"]`)?.focus();
      } else if(result.error==='duplicate') {
        data.active=null;data.deadline=0;data.restSetId=null;store();render();flash('sessionDuplicate');
      } else flash(result.error==='missing'?'sessionDuplicate':'requireCompletedSet');
      return;
    }
    const before=achievementState(history).earned;
    data.history=result.history;data.active=null;data.deadline=0;data.restSetId=null;
    const earned=achievementState().earned;
    const options=data.achievementSettings;
    const unlocked=Object.keys(earned).filter(id=>!before[id]);
    if(options && earned.goal && !options.unlocked?.goal)
      data.achievementSettings={...options,unlocked:{goal:earned.goal}};
    try {store();} catch {
      data.history=history;data.active=session;data.achievementSettings=options;flash('sessionSaveFailed');return;
    }
    try {reminders.complete(result.session);} catch {}
    render();workoutSummary(result.session,history,options?.enabled===false||options?.notices===false?[]:unlocked);
  }
});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event});
window.addEventListener('appinstalled',()=>{installPrompt=null;render()});
if(navigator.serviceWorker) {
  let controlled=Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(controlled) location.reload();
    else { controlled=true;setOfflineReady(); }
  });
  navigator.serviceWorker.ready.then(setOfflineReady);
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(registration=>{
    let lastCheck=Date.now();
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible' && navigator.onLine && Date.now()-lastCheck>5*60000) {
        lastCheck=Date.now();registration.update().catch(()=>{});
      }
    });
  }).catch(console.error);
}
reminders=createReminders({
  key:scopedKey,lang:()=>lang,modal,rerender:render,authenticated:()=>Boolean(currentScope()),
  getData:()=>({routines:data.routines,history:data.history,active:data.active,moves:data.reminderMoves}),
  changePlan(move) {
    const moves=(data.reminderMoves??[]).filter(row=>row.routineId!==move.routineId||row.from!==move.from);
    data.reminderMoves=[...moves.slice(-29),move];store();
  },
  openReminder(kind,id,item) {
    if(kind==='weekly'){
      modal('FITSPACE Wrapped','<div id="wrapped-recap"></div>');
      mountWrapped($('#wrapped-recap'),{history:data.history,find:exercise,goal:data.weeklyGoal??3,lang,label:t,today:item?.summaryThrough?new Date(item.summaryThrough+'T12:00:00'):new Date()});return;
    }
    if(kind==='short'){openAdaptiveWorkout(id,20);return;}
    if(kind==='unfinished'&&data.active)sessionOpen=true;
    navigate('workouts');
  },
});
reminders.refresh();
resumePendingAccountSync();
const reminderURL=new URL(location.href),reminderID=reminderURL.searchParams.get('reminder');
if(reminderID) {
  reminderURL.searchParams.delete('reminder');window.history.replaceState(null,'',reminderURL);
  setTimeout(()=>reminders.resumeLink(reminderID),0);
}

render();
if(tab!=='help'&&!new URL(location.href).searchParams.has('membership')&&!new URL(location.href).searchParams.has('routine')&&!onboardingPreferences&&!data.history.length&&!data.active&&(!data.routines.length||isUntouchedDefaultRoutines())) requestAnimationFrame(()=>beginOnboarding(false));
setInterval(timerUpdate,250);
requestAnimationFrame(()=>$('#splash').classList.add('loaded'));

window.addEventListener('storage',event=>{if(event.key==='fitspace-account-scope') location.reload();});

document.addEventListener('click',async event=>{
  const id=event.target.closest('[data-share-badge]')?.dataset.shareBadge;
  if(!id || data.achievementSettings?.enabled===false || !achievementState().earned[id])return;
  try {await shareAchievement(badgeName(id));}
  catch(error) {if(error.name!=='AbortError')alert(lang==='vi'?'Chưa tạo được thẻ thành tích.':'Could not create the achievement card.');}
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='achievement-settings')return;
  event.preventDefault();
  const form=new FormData(event.target),personalGoal=Number(form.get('goal'));
  if(!Number.isInteger(personalGoal)||personalGoal<0||personalGoal>10000)return;
  const prior=achievementState().earned.goal;
  data.achievementSettings={enabled:form.has('enabled'),notices:form.has('notices'),personalGoal,unlocked:prior?{goal:prior}:{}};
  const earned=achievementState().earned.goal;
  if(earned)data.achievementSettings.unlocked.goal=earned;
  store();render();
});


const incomingRoutine=new URL(location.href).searchParams.get('routine');
if(incomingRoutine)void sharedRoutines().preview(incomingRoutine);

if(new URL(location.href).searchParams.get('membership')==='1') {
  const url=new URL(location.href);
  url.searchParams.delete('membership');
  window.history.replaceState(null,'',url);
  modal('FITSPACE Free / Pro','<div id="membership-view"></div>');
  mountMembership($('#membership-view'),lang);
}
