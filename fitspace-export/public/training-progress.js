export const muscleBuckets = {
  chest:['pec'], back:['lats','trap','erectors'], shoulders:['delt'],
  bi:['bi'], tri:['tri'], forearm:['forearm'], quad:['quad'], ham:['ham'],
  glutes:['glutes'], adductors:['adductors'], calf:['calf'], core:['abs','hip-flexor'],
};

export function latestExercise(history,id) {
  return history.findLast(session=>session.sets[id]?.length);
}

export const defaultProgressionConfig = Object.freeze({
  sessionsToProgress:2,
  maxRpe:8,
  repStep:1,
  timeStep:5,
  increments:Object.freeze({barbell:2.5,dumbbell:1,kettlebell:2,machine:2.5,cable:1.25,'resistance-band':0,bodyweight:0}),
});

const working = sets => (sets??[]).filter(set=>set.completed!==false&&(set.kind??set.type??'working')==='working');
const actual = value => value!==''&&value!==null&&value!==undefined&&Number.isFinite(Number(value));
const roundLoad = value => Math.round(value*100)/100;

function smallestIncrement(equipment,config,exercise) {
  const available=exercise?.availableIncrements?.length?exercise.availableIncrements:config.increments?.[equipment];
  if(Array.isArray(available)) return available.map(Number).filter(value=>Number.isFinite(value)&&value>0).sort((a,b)=>a-b)[0]??null;
  return Number.isFinite(Number(available))&&Number(available)>0?Number(available):null;
}

function efforts(sets,target,config) {
  const threshold=Math.min(Number.isFinite(target.rpe)?target.rpe:config.maxRpe,config.maxRpe);
  const desiredRir=Math.max(0,10-threshold);
  const results=sets.map(set=>{
    const rpe=actual(set.rpe)?Number(set.rpe):null,rir=actual(set.rir)?Number(set.rir):null;
    if(rpe!==null) return {available:true,acceptable:rpe<=threshold,high:rpe>threshold};
    if(rir!==null) return {available:true,acceptable:rir>=desiredRir,high:rir<desiredRir};
    return {available:false,acceptable:false,high:false};
  });
  return {results,available:results.every(item=>item.available),acceptable:results.every(item=>item.acceptable),high:results.some(item=>item.high)};
}

function sessionRecord(session,id,target,equipment,config,{requireScheme=false}={}) {
  const sets=working(session?.sets?.[id]);
  if(!sets.length) return null;
  const pastTarget=session.targets?.[id];
  if(Boolean(pastTarget?.perSide)!==Boolean(target.perSide)) return null;
  if(pastTarget?.equipment&&pastTarget.equipment!==equipment) return null;
  const schemeKnown=Number.isFinite(pastTarget?.min)&&Number.isFinite(pastTarget?.max)&&Number.isInteger(pastTarget?.sets);
  const schemeMatches=schemeKnown&&pastTarget.min===target.min&&pastTarget.max===target.max&&pastTarget.sets===target.sets;
  if(requireScheme&&(!schemeMatches||pastTarget.equipment!==equipment)) return null;
  const counted=sets.slice(0,target.sets);
  const reps=counted.map(set=>Number(set.reps)).filter(value=>Number.isFinite(value)&&value>0);
  const loads=counted.map(set=>Number(set.weight)).filter(value=>Number.isFinite(value)&&value>=0);
  if(!reps.length||!loads.length) return null;
  const effort=efforts(counted,target,config);
  const load=loads.reduce((sum,value)=>sum+value,0)/loads.length;
  return {session,sets:counted,reps,loads,load,totalReps:reps.reduce((sum,value)=>sum+value,0),
    complete:counted.length===target.sets&&reps.length===target.sets,schemeKnown,schemeMatches,effort};
}

function defaultedConfig(config={}) {
  return {...defaultProgressionConfig,...config,increments:{...defaultProgressionConfig.increments,...config.increments}};
}

function comparableRecords(history,id,target,equipment,config) {
  const chronological=history.map((session,index)=>({session,index})).sort((a,b)=>{
    const dateA=Date.parse(a.session.completedAt??a.session.date??'')||a.index;
    const dateB=Date.parse(b.session.completedAt??b.session.date??'')||b.index;
    return dateA-dateB||a.index-b.index;
  });
  return chronological.map(({session})=>sessionRecord(session,id,target,equipment,config,{requireScheme:true})).filter(Boolean);
}

function repsFor(record,target,{increment=1,mode='reps'}={}) {
  const step=mode==='seconds'?increment:1;
  return Array.from({length:target.sets},(_,index)=>{
    const old=record?.reps?.[Math.min(index,Math.max(0,(record?.reps?.length??1)-1))];
    const base=Number.isFinite(old)?old:target.min;
    return Math.round(Math.min(target.max,Math.max(target.min,base+increment))*10)/10;
  });
}

export function recommendProgression(history,id,target={},exercise={},userConfig={}) {
  const config=defaultedConfig(userConfig);
  const equipment=exercise.equipment??target.equipment??'machine';
  const mode=target.measure==='seconds'||exercise.measure==='seconds'||id==='plank'?'seconds':'reps';
  const loadMode=target.loadMode??exercise.loadMode??(id.toLowerCase().includes('assisted')?'assistance':equipment==='bodyweight'?'bodyweight':'external');
  const available=comparableRecords(history,id,target,equipment,config);
  const recent=available.slice(-config.sessionsToProgress);
  const current=available.at(-1)??null,previous=available.at(-2)??null;
  const increment=smallestIncrement(equipment,config,exercise);
  const lastLoad=current?.load??null;
  const setReps=repsFor(current,target,{increment:mode==='seconds'?config.timeStep:config.repStep,mode});
  const previousPerformance=current?{
    date:current.session.date??current.session.completedAt?.slice(0,10)??null,
    weight:current.load,reps:current.reps,
    rpe:current.sets.map(set=>actual(set.rpe)?Number(set.rpe):null),
    rir:current.sets.map(set=>actual(set.rir)?Number(set.rir):null),
    sets:current.sets.length,
  }:null;
  const signature=JSON.stringify([id,equipment,Boolean(target.perSide),mode,target.min,target.max,target.sets,
    config.sessionsToProgress,config.maxRpe,increment,
    recent.map(record=>[record.session.sessionId??record.session.completedAt??record.session.date,record.load,record.reps])]);
  const base={exerciseId:id,status:'insufficient',loadMode,measure:mode,equipment,increment,suggestedWeight:lastLoad,
    suggestedReps:current?.reps?.length?setReps:Array.from({length:target.sets??0},()=>target.min),
    previousPerformance,comparedSessions:available.length,requiredSessions:config.sessionsToProgress,
    signature,reasonKey:'progression_reason_insufficient',canIncrease:false};
  if(!Number.isInteger(target.sets)||target.sets<1||!Number.isFinite(target.min)||!Number.isFinite(target.max)||target.min>target.max||!current) return base;

  const tooHard=current.effort.high;
  const notEnoughEffortData=!current.effort.available;
  const lastTrendDeclined=previous&&current.complete&&previous.complete&&current.load===previous.load&&current.totalReps<previous.totalReps;
  const severelyDeclined=previous&&current.complete&&previous.complete&&current.load===previous.load&&current.totalReps<=previous.totalReps-2;
  const topEffortQualified=recent.length===config.sessionsToProgress&&recent.every(record=>
    record.complete&&record.schemeMatches&&record.reps.length===target.sets&&record.reps.every(value=>value>=target.max)&&
    record.effort.available&&record.effort.acceptable);
  const repeatedTop=topEffortQualified&&recent.every(record=>record.loads.every(value=>value===record.loads[0])&&record.load===recent[0].load);

  if(mode==='seconds') {
    base.status=tooHard?'reduce':topEffortQualified?'increase':'maintain';
    base.suggestedWeight=lastLoad;
    base.suggestedReps=tooHard?current.reps.map(value=>Math.max(target.min,value-config.timeStep)):
      topEffortQualified?Array.from({length:target.sets},(_,index)=>Math.max(target.max,current.reps[index]??target.max)+config.timeStep):repsFor(current,target,{increment:config.timeStep,mode});
    base.reasonKey=tooHard?'progression_reason_high_effort':topEffortQualified?'progression_reason_time_increase':
      recent.length<config.sessionsToProgress&&current.reps.every(value=>value>=target.max)
        ?notEnoughEffortData?'progression_reason_effort_missing':'progression_reason_need_session'
        :notEnoughEffortData&&current.reps.every(value=>value>=target.max)?'progression_reason_effort_missing':'progression_reason_time';
    base.canIncrease=topEffortQualified;
    return base;
  }
  if(loadMode==='bodyweight'||loadMode==='band') {
    base.status=tooHard||severelyDeclined?'reduce':'maintain';
    base.suggestedWeight=null;
    base.suggestedReps=tooHard||severelyDeclined?current.reps.map(value=>Math.max(target.min,value-1)):repsFor(current,target,{increment:config.repStep});
    base.reasonKey=tooHard?'progression_reason_high_effort':severelyDeclined?'progression_reason_decline':loadMode==='band'?'progression_reason_band':'progression_reason_bodyweight';
    base.canIncrease=false;
    return base;
  }

  const weightStep=increment;
  if(tooHard||severelyDeclined||lastTrendDeclined) {
    const reduce=tooHard||severelyDeclined;
    base.status=reduce&&weightStep&&lastLoad!==null?'reduce':'maintain';
    base.suggestedWeight=base.status==='reduce'?roundLoad(loadMode==='assistance'?lastLoad+weightStep:Math.max(0,lastLoad-weightStep)):lastLoad;
    base.suggestedReps=reduce?current.reps.map(value=>Math.max(target.min,Math.min(target.max,value-1))):current.reps.slice(0,target.sets);
    base.reasonKey=tooHard?'progression_reason_high_effort':'progression_reason_decline';
    return base;
  }
  if(repeatedTop&&weightStep&&loadMode!=='assistance') {
    base.status='increase';base.suggestedWeight=roundLoad(lastLoad+weightStep);
    base.suggestedReps=Array.from({length:target.sets},()=>target.min);
    base.reasonKey='progression_reason_increase';base.canIncrease=true;
    return base;
  }
  if(repeatedTop&&weightStep&&loadMode==='assistance') {
    base.status='increase';base.suggestedWeight=roundLoad(Math.max(0,lastLoad-weightStep));
    base.suggestedReps=Array.from({length:target.sets},()=>target.min);
    base.reasonKey='progression_reason_assistance';base.canIncrease=true;
    return base;
  }
  base.status='maintain';base.suggestedWeight=lastLoad;
  base.suggestedReps=repsFor(current,target,{increment:config.repStep});
  base.reasonKey=notEnoughEffortData&&current.reps.every(value=>value>=target.max)
    ?'progression_reason_effort_missing'
    :recent.length<config.sessionsToProgress&&current.complete&&current.reps.every(value=>value>=target.max)
      ?'progression_reason_need_session':'progression_reason_maintain';
  return base;
}

export function overloadSuggestion(previous,id,target,equipment,history=[],config={}) {
  const records=history.length?history:previous?[previous]:[];
  const result=recommendProgression(records,id,target,{equipment},config);
  return result.status==='increase'?{load:result.previousPerformance.weight,increment:result.increment,next:result.suggestedWeight,reasonKey:result.reasonKey}:null;
}

export function weeklyMuscleSets(sessions,findExercise) {
  const totals=Object.fromEntries(Object.keys(muscleBuckets).map(group=>[group,0]));
  for(const session of sessions) {
    for(const [id,sets] of Object.entries(session.sets)) {
      const item=findExercise(id);
      if(!item) continue;
      const count=sets.filter(set=>Number(set.reps)>0 && set.completed!==false).length;
      for(const [group,keys] of Object.entries(muscleBuckets)) {
        if(keys.some(key=>item.primary.includes(key))) totals[group]+=count;
      }
    }
  }
  return totals;
}
