const DAY=86400000;
const timePattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const formatters=new Map();
export const categories=['planned','unfinished','weekly','custom'];
const weekDays=[0,1,2,3,4,5,6];

export function reminderDefaults() {
  return {enabled:false,browser:false,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',
    days:weekDays,time:'18:00',weeklyDay:0,weeklyTime:'17:00',quietStart:'22:00',quietEnd:'07:00',
    categories:{planned:true,unfinished:true,weekly:true,custom:false},customDays:[],customTime:'18:00',customText:''};
}
function zonedFormatter(zone) {
  if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',
    month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
  return formatters.get(zone);
}
export function normalizeReminders(raw={}) {
  const defaults=reminderDefaults();
  const value={...defaults,...raw};
  try{zonedFormatter(value.timezone).format(0);}catch{value.timezone=defaults.timezone;}
  for(const field of ['time','weeklyTime','quietStart','quietEnd','customTime'])if(!timePattern.test(value[field]))value[field]=defaults[field];
  for(const field of ['days','customDays'])value[field]=[...new Set((Array.isArray(value[field])?value[field]:defaults[field]).filter(day=>weekDays.includes(day)))];
  value.weeklyDay=weekDays.includes(value.weeklyDay)?value.weeklyDay:defaults.weeklyDay;
  value.categories=Object.fromEntries(categories.map(key=>[key,Boolean(raw.categories?.[key]??defaults.categories[key])]));
  value.customText=String(value.customText??'').trim().slice(0,120);
  return value;
}
export function reminderClock(timestamp,zone) {
  const parts=Object.fromEntries(zonedFormatter(zone).formatToParts(timestamp).map(({type,value})=>[type,value]));
  return {day:parts.year+'-'+parts.month+'-'+parts.day,time:parts.hour+':'+parts.minute};
}
const dayEpoch=day=>Date.parse(day+'T00:00:00Z');
const dayKey=value=>new Date(value).toISOString().slice(0,10);
const weekday=day=>new Date(dayEpoch(day)).getUTCDay();
const shift=(day,n)=>dayKey(dayEpoch(day)+n*DAY);

// Probe offsets around the wall time. Repeated times choose the first instant.
export function reminderInstant(day,time,zone) {
  const wall=Date.parse(day+'T'+time+':00Z');
  const offsets=new Set([-DAY,0,DAY].map(delta=>{
    const probe=wall+delta, clock=reminderClock(probe,zone);
    return Date.parse(clock.day+'T'+clock.time+':00Z')-probe;
  }));
  const candidates=[...offsets].map(offset=>wall-offset).sort((a,b)=>a-b);
  return candidates.find(value=>{
    const clock=reminderClock(value,zone);
    return clock.day===day&&clock.time===time;
  })??null;
}
function allowedTime(time,settings) {
  const {quietStart:start,quietEnd:end}=settings;
  if(start===end)return true;
  return !(start<end?time>=start&&time<end:time>=start||time<end);
}
const hasCompletedSet=session=>Object.values(session.sets??{}).some(sets=>sets.some(set=>set.completed!==false&&Number(set.reps)>0));
function completedOn(history,day,zone,routineId=null) {
  return (history??[]).some(session=>{
    if(routineId&&String(session.routineId??session.id)!==String(routineId))return false;
    const timestamp=Date.parse(session.completedAt);
    const local=Number.isFinite(timestamp)?reminderClock(timestamp,zone).day:String(session.date??'').slice(0,10);
    return local===day&&hasCompletedSet(session);
  });
}
export function plannedRoutinesForDay(routines,moves,day) {
  return (routines??[]).filter(routine=>{
    const entries=(moves??[]).filter(move=>move.routineId===routine.id);
    if(entries.some(move=>move.to===day))return true;
    if(entries.some(move=>move.from===day))return false;
    return routine.day===weekday(day);
  });
}
export function reminderPlan({settings,routines=[],history=[],active=null,moves=[],now=Date.now(),days=1}) {
  const prefs=normalizeReminders(settings);
  if(!prefs.enabled)return [];
  const today=reminderClock(now,prefs.timezone).day,items=[];
  const add=(kind,day,time,details={})=>{
    const adjusted=allowedTime(time,prefs)?time:prefs.quietEnd;
    // If quiet hours continue overnight, skip rather than send earlier or on a rest day.
    if(adjusted<time)return;
    const at=reminderInstant(day,adjusted,prefs.timezone);
    if(at!==null)items.push({kind,day,at,id:details.id??kind+':'+day,...details});
  };
  for(let i=0;i<days;i++) {
    const day=shift(today,i),dow=weekday(day);
    if(prefs.categories.planned&&prefs.days.includes(dow)&&!active) {
      const pending=plannedRoutinesForDay(routines,moves,day).find(routine=>!completedOn(history,day,prefs.timezone,routine.id));
      if(pending)add('planned',day,prefs.time,{routineId:pending.id});
    }
    if(prefs.categories.weekly&&prefs.weeklyDay===dow) {
      // Always summarize the most recent completed Monday–Sunday block.
      const monday=shift(day,-((dow+6)%7)), previous=shift(monday,-7);
      const count=Array.from({length:7},(_,index)=>completedOn(history,shift(previous,index),prefs.timezone)).filter(Boolean).length;
      if(count)add('weekly',day,prefs.weeklyTime,{count,summaryThrough:shift(monday,-1)});
    }
    if(prefs.categories.custom&&prefs.customDays.includes(dow)&&prefs.customText)add('custom',day,prefs.customTime,{text:prefs.customText});
  }
  if(prefs.categories.unfinished&&active?.sessionId&&Number.isFinite(new Date(active.startedAt).getTime())) {
    const due=new Date(active.startedAt).getTime()+2*3600000,clock=reminderClock(Math.ceil(Math.max(due,now)/60000)*60000,prefs.timezone);
    if(now<=due+DAY)add('unfinished',clock.day,clock.time,{id:'unfinished:'+active.sessionId,routineId:active.routineId??active.id});
  }
  return items.sort((a,b)=>a.at-b.at);
}

export function mostRecentMissed({routines,history,moves,settings,now=Date.now()}) {
  const prefs=normalizeReminders(settings);
  if(!prefs.enabled||!prefs.categories.planned)return null;
  const today=reminderClock(now,prefs.timezone).day;
  for(let offset=1;offset<=7;offset++) {
    const from=shift(today,-offset);
    if((prefs.enabledAt&&from<reminderClock(prefs.enabledAt,prefs.timezone).day)||!prefs.days.includes(weekday(from)))continue;
    for(const routine of plannedRoutinesForDay(routines,moves,from)) {
      if(moves?.some(move=>move.routineId===routine.id&&move.from===from))continue;
      if(!completedOn(history,from,prefs.timezone,routine.id)&&
        !Array.from({length:offset},(_,i)=>completedOn(history,shift(from,i+1),prefs.timezone,routine.id)).some(Boolean))
        return {routineId:routine.id,from,today};
    }
  }
  return null;
}
