const keyOf = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
const sessionsOn = (history,date) => history.filter(session=>session.date===keyOf(date));
const sessionVolume = session => Object.entries(session.sets??{}).reduce((total,[id,sets])=>
  total+sets.reduce((sum,set)=>sum+(Number(set.weight)||0)*(Number(set.reps)||0),0)*(session.targets?.[id]?.perSide?2:1),0);
const workingSetCount = session => Object.values(session.sets??{}).flat().filter(set=>Number(set.reps)>0&&!set.warmup).length;

export function weekCalendar(routines,history,today=new Date(),countPastAsMissed=true) {
  const start=new Date(today);
  start.setHours(12,0,0,0);
  start.setDate(start.getDate()-((start.getDay()+6)%7));
  return Array.from({length:7},(_,index)=>{
    const date=new Date(start);date.setDate(start.getDate()+index);
    const scheduled=routines.filter(routine=>routine.day===date.getDay());
    const sessions=sessionsOn(history,date);
    const completed=sessions.length>0;
    const missed=countPastAsMissed&&keyOf(date)<keyOf(today)&&scheduled.length>0&&!completed;
    return {date:keyOf(date),weekday:date.getDay(),isToday:keyOf(date)===keyOf(today),scheduled,sessions,
      status:completed?'completed':missed?'missed':scheduled.length?'planned':'rest'};
  });
}

export function weeklyTrainingSummary(history,today=new Date()) {
  const calendar=weekCalendar([],history,today);
  const start=calendar[0].date;
  const end=keyOf(today);
  const priorStart=new Date(start+'T12:00:00');priorStart.setDate(priorStart.getDate()-7);
  const priorEnd=new Date(end+'T12:00:00');priorEnd.setDate(priorEnd.getDate()-7);
  const current=history.filter(session=>session.date>=start&&session.date<=end);
  const previous=history.filter(session=>session.date>=keyOf(priorStart)&&session.date<=keyOf(priorEnd));
  const total=sessions=>({workouts:sessions.length,
    sets:sessions.reduce((sum,session)=>sum+workingSetCount(session),0),
    volume:sessions.reduce((sum,session)=>sum+sessionVolume(session),0)});
  return {current:total(current),previous:total(previous)};
}

export function nextScheduledWorkout(routines,today=new Date(),history=[]) {
  for(let offset=0;offset<=7;offset++) {
    const date=new Date(today);date.setHours(12,0,0,0);date.setDate(date.getDate()+offset);
    const scheduled=routines.filter(routine=>routine.day===date.getDay());
    if(scheduled.length&&!(offset===0&&sessionsOn(history,date).length)) return {date:keyOf(date),weekday:date.getDay(),routines:scheduled,isToday:offset===0};
  }
  return null;
}

export function missedScheduledWorkouts(routines,history,today=new Date()) {
  const calendar=weekCalendar(routines,history,today);
  return calendar.filter(day=>day.status==='missed').reduce((total,day)=>total+day.scheduled.length,0);
}

export function recentPersonalRecords(history,lookupExercise,limit=3) {
  const best=new Map(),records=[];
  const ordered=history.map((session,index)=>({session,index})).sort((a,b)=>a.session.date.localeCompare(b.session.date)||a.index-b.index);
  for(const {session} of ordered) {
    for(const [id,sets] of Object.entries(session.sets??{})) {
      if(!lookupExercise(id)) continue;
      const max=Math.max(0,...sets.map(set=>Number(set.weight)||0));
      if(max>(best.get(id)??0)) {
        best.set(id,max);
        records.push({id,weight:max,date:session.date});
      }
    }
  }
  return records.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,limit);
}

export function recoveryEntryForToday(entries,today=new Date()) {
  return entries?.[keyOf(today)]??null;
}
