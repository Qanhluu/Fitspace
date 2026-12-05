import {muscleBuckets} from './training-progress.js';

export const progressRanges={7:7,30:30,90:90,'6m':6,'1y':12,all:null};
const isoDate=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const sessionDate=session=>String(session?.date??session?.completedAt??'').slice(0,10);
export const setKind=set=>set.kind??set.type??(set.warmup?'warmup':'working');
const validSet=set=>set.completed!==false&&Number(set.reps)>0;
export function filterProgressSessions(history,range='30',today=new Date()) {
  const end=isoDate(today),period=Object.hasOwn(progressRanges,range)?progressRanges[range]:30;
  let start=null;
  if(period!==null) {
    const date=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);
    if(['6m','1y'].includes(range)) date.setMonth(date.getMonth()-period);
    else date.setDate(date.getDate()-period+1);
    start=isoDate(date);
  }
  return (history??[]).filter(item=>{const date=sessionDate(item);return date&&date<=end&&(!start||date>=start);})
    .slice().sort((a,b)=>sessionDate(a).localeCompare(sessionDate(b))||String(a.completedAt??'').localeCompare(String(b.completedAt??'')));
}
const modeFor=(session,id,find)=>{const item=find(id),target=session.targets?.[id]??{};return {
  loadMode:target.loadMode??item?.loadMode??(item?.equipment==='bodyweight'?'bodyweight':'external'),
  measure:target.measure??item?.measure??'reps',perSide:Boolean(target.perSide)
};};
export function exerciseSets(session,id,{includeDrop=false}={}) {
  return (session.sets?.[id]??[]).filter(set=>validSet(set)&&(setKind(set)==='working'||(includeDrop&&setKind(set)==='drop')));
}
export function trainingMetrics(sessions,find,weeklyGoal=3,today=new Date(),range='all') {
  let externalVolume=0,bodyweightReps=0,bandReps=0,timeSeconds=0,workingSets=0,durationSeconds=0,durationCount=0;
  const activeDays=new Set();
  for(const session of sessions??[]) {
    const date=sessionDate(session);if(date)activeDays.add(date);
    const duration=Number(session.durationSeconds);if(Number.isFinite(duration)&&duration>0){durationSeconds+=duration;durationCount++;}
    for(const [id,sets] of Object.entries(session.sets??{})) {
      const mode=modeFor(session,id,find);
      workingSets+=(sets??[]).filter(set=>validSet(set)&&setKind(set)==='working').length;
      for(const set of exerciseSets(session,id,{includeDrop:true})) {
        const reps=Number(set.reps)||0,weight=Number(set.weight)||0;
        if(mode.measure==='seconds'){timeSeconds+=reps;continue;}
        if(mode.loadMode==='external'&&weight>0)externalVolume+=weight*reps*(mode.perSide?2:1);
        else if(mode.loadMode==='bodyweight')bodyweightReps+=reps;
        else if(mode.loadMode==='band')bandReps+=reps;
      }
    }
  }
  const weekStart=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));
  const weekStartKey=isoDate(weekStart),todayKey=isoDate(today),monthKey=todayKey.slice(0,7);
  const weekSessions=(sessions??[]).filter(s=>sessionDate(s)>=weekStartKey&&sessionDate(s)<=todayKey);
  const monthSessions=(sessions??[]).filter(s=>sessionDate(s).startsWith(monthKey));
  const weeks=new Map();
  for(const session of sessions??[]) {const date=new Date(sessionDate(session)+'T12:00:00');date.setDate(date.getDate()-((date.getDay()+6)%7));const key=isoDate(date);weeks.set(key,(weeks.get(key)??0)+1);}
  const rangeLength=progressRanges[range];
  const periodStart=rangeLength===null||rangeLength===undefined?(sessions?.length?new Date(sessionDate(sessions[0])+'T12:00:00'):today):new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);
  if(rangeLength!==null&&rangeLength!==undefined) {
    if(['6m','1y'].includes(range))periodStart.setMonth(periodStart.getMonth()-rangeLength);
    else periodStart.setDate(periodStart.getDate()-rangeLength+1);
  }
  periodStart.setDate(periodStart.getDate()-((periodStart.getDay()+6)%7));
  const currentWeek=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);currentWeek.setDate(currentWeek.getDate()-((currentWeek.getDay()+6)%7));
  const periodWeeks=Math.max(1,Math.floor((currentWeek-periodStart)/(7*86400000))+1);
  const weeksMet=Array.from({length:periodWeeks},(_,index)=>{const monday=new Date(periodStart);monday.setDate(monday.getDate()+index*7);return weeks.get(isoDate(monday))??0;}).filter(count=>count>=weeklyGoal).length;
  return {workouts:sessions?.length??0,activeDays:activeDays.size,weekSessions:weekSessions.length,monthSessions:monthSessions.length,
    weeklyGoal,goalProgress:Math.min(weekSessions.length,weeklyGoal),weeksMet,periodWeeks,consistency:Math.round(weeks.size/periodWeeks*100),
    externalVolume,bodyweightReps,bandReps,timeSeconds,workingSets,averageDuration:durationCount?durationSeconds/durationCount:null,durationCount};
}
function groupsFor(keys) {return new Set(Object.entries(muscleBuckets).filter(([,values])=>values.some(value=>keys?.includes(value))).map(([group])=>group));}
export function muscleSetBalance(sessions,find,secondaryCredit=.5) {
  const totals=Object.fromEntries(Object.keys(muscleBuckets).map(key=>[key,{primary:0,secondary:0,effective:0}]));
  for(const session of sessions??[])for(const [id] of Object.entries(session.sets??{})) {
    const item=find(id);if(!item)continue;
    const primary=groupsFor(item.primary),secondary=groupsFor(item.secondary);
    for(const set of exerciseSets(session,id)) {
      for(const group of primary)totals[group].primary++;
      for(const group of secondary)if(!primary.has(group))totals[group].secondary++;
    }
  }
  for(const value of Object.values(totals))value.effective=value.primary+value.secondary*secondaryCredit;
  return totals;
}
export function exerciseProgressSeries(sessions,id,find) {
  const item=find(id);if(!item)return [];
  return (sessions??[]).flatMap(session=>{const sets=exerciseSets(session,id);if(!sets.length)return [];
    const mode=modeFor(session,id,find),reps=sets.map(set=>Number(set.reps)||0),loads=sets.map(set=>Number(set.weight)||0).filter(value=>value>0);
    return [{date:sessionDate(session),session,loadMode:mode.loadMode,measure:mode.measure,load:loads.length?Math.max(...loads):null,reps:Math.max(...reps),seconds:mode.measure==='seconds'?Math.max(...reps):null}];
  });
}
export function personalRecordEvents(history,find) {
  const bestLoad=new Map(),bestReps=new Map(),bestExternalReps=new Map(),bestTime=new Map(),events=[];
  for(const session of [...(history??[])].sort((a,b)=>sessionDate(a).localeCompare(sessionDate(b))))for(const [id] of Object.entries(session.sets??{})) {
    const item=find(id);if(!item)continue;const mode=modeFor(session,id,find);
    for(const set of exerciseSets(session,id)){const reps=Number(set.reps)||0,weight=Number(set.weight)||0,date=sessionDate(session);
      if(mode.measure==='seconds'){if(reps>(bestTime.get(id)??0)){bestTime.set(id,reps);events.push({id,type:'time',value:reps,reps,date,session});}}
      else if(mode.loadMode==='external'&&weight>0){if(weight>(bestLoad.get(id)??0)){bestLoad.set(id,weight);events.push({id,type:'load',value:weight,reps,date,session});}if(reps>(bestExternalReps.get(id)??0)){bestExternalReps.set(id,reps);events.push({id,type:'reps',value:reps,weight,date,session});}}
      else if(['bodyweight','band'].includes(mode.loadMode)){if(reps>(bestReps.get(id)??0)){bestReps.set(id,reps);events.push({id,type:mode.loadMode==='band'?'band_reps':'bodyweight_reps',value:reps,reps,date,session});}}
    }
  }
  return events;
}
export function durationSeries(sessions) {return (sessions??[]).filter(s=>Number.isFinite(Number(s.durationSeconds))&&Number(s.durationSeconds)>0).map(session=>({date:sessionDate(session),minutes:Number(session.durationSeconds)/60,session}));}
export function bodySeries(entries={},range='30',today=new Date()) {
  const dates=new Set(filterProgressSessions(Object.keys(entries).map(date=>({date})),range,today).map(sessionDate));
  return Object.entries(entries).filter(([date,value])=>dates.has(date)&&Number.isFinite(Number(value))&&Number(value)>0).sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>({date,value:Number(value)}));
}
