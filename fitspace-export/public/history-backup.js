const validNumber=(value,min,max)=>
  (typeof value==='string' || typeof value==='number') && value!=='' &&
  Number.isFinite(Number(value)) && Number(value)>=min && Number(value)<=max;

export function readHistoryBackup(text, knownExercise) {
  const backup=JSON.parse(text);
  if(backup?.format!=='fitspace-history' || backup.version!==1 || !Array.isArray(backup.history)) throw Error('Invalid FITSPACE history');
  return backup.history.map(session=>{
    if(!session || typeof session.date!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(session.date) ||
      !Number.isFinite(Date.parse(session.date)) || new Date(session.date).toISOString().slice(0,10)!==session.date ||
      !session.sets || typeof session.sets!=='object' || Array.isArray(session.sets)) throw Error('Invalid session');
    function parseSets(groups) {
      if(!groups || typeof groups!=='object' || Array.isArray(groups)) throw Error('Invalid sets');
      return Object.fromEntries(Object.entries(groups).map(([id,entries])=>{
        if(!knownExercise(id) || !Array.isArray(entries)) throw Error('Invalid exercise');
        return [id,entries.map(set=>{
          if(!set || !validNumber(set.reps,1,999) || !Number.isInteger(Number(set.reps)) ||
            (set.weight!=='' && !validNumber(set.weight,0,9999)) ||
            (set.rpe!=null && set.rpe!=='' && !validNumber(set.rpe,1,10)) ||
            (set.rir!=null && set.rir!=='' && !validNumber(set.rir,0,10))) throw Error('Invalid set');
          return {reps:set.reps,weight:set.weight,
            ...(set.rpe!=null?{rpe:set.rpe}:{}),...(set.rir!=null?{rir:set.rir}:{}),
            ...(typeof set.completed==='boolean'?{completed:set.completed}:{}),
            ...(['working','warmup','drop'].includes(set.kind??set.type)?{kind:set.kind??set.type}:{})};
        })];
      }));
    }
    const sets=parseSets(session.sets);
    const warmupSets=parseSets(session.warmupSets??{});
    const targets=Object.fromEntries(Object.keys(sets).filter(id=>session.targets?.[id]).map(id=>{
      const target=session.targets[id],safe={perSide:target.perSide===true};
      for(const field of ['sets','min','max','rest','rpe'])if(validNumber(target[field],0,999))safe[field]=Number(target[field]);
      for(const [field,options] of Object.entries({measure:['reps','seconds'],loadMode:['external','bodyweight','assistance','band']}))
        if(options.includes(target[field]))safe[field]=target[field];
      if(typeof target.equipment==='string'&&/^[a-z-]{1,32}$/.test(target.equipment))safe.equipment=target.equipment;
      return [id,safe];
    }));
    if(![...Object.values(sets),...Object.values(warmupSets)].some(items=>items.length)) throw Error('Empty session');
    const swapEvents=Array.isArray(session.swapEvents) ? session.swapEvents.filter(event=>event &&
      [event.plannedExerciseId,event.fromExerciseId,event.actualExerciseId].every(knownExercise) &&
      typeof event.at==='string' && Number.isFinite(Date.parse(event.at)))
      .map(({plannedExerciseId,fromExerciseId,actualExerciseId,at})=>({plannedExerciseId,fromExerciseId,actualExerciseId,at})) : [];
    const name=typeof session.name==='string' ? session.name.slice(0,120) : '';
    const names=session.names && ['en','vi'].every(code=>typeof session.names[code]==='string')
      ? {en:session.names.en.slice(0,120),vi:session.names.vi.slice(0,120)} : undefined;
    const sessionId=typeof session.sessionId==='string'&&/^[a-f0-9-]{36}$/i.test(session.sessionId)?session.sessionId:undefined;
    const completedAt=typeof session.completedAt==='string'&&Number.isFinite(Date.parse(session.completedAt))?session.completedAt:undefined;
    const durationSeconds=validNumber(session.durationSeconds,0,31*86400)?Number(session.durationSeconds):undefined;
    const routineId=typeof session.routineId==='string'&&/^[a-z0-9_-]{1,120}$/i.test(session.routineId)?session.routineId:undefined;
    return {date:session.date,name,names,sets,warmupSets,targets,swapEvents,sessionId,routineId,completedAt,durationSeconds};
  });
}

export function mergeHistory(existing,incoming) {
  const key=session=>JSON.stringify([
    session.date,session.names?.en??session.name??'',session.names?.vi??session.name??'',
    Object.entries(session.sets).filter(([,sets])=>sets.length).sort(([a],[b])=>a.localeCompare(b)).map(([id,sets])=>
      [id,Boolean(session.targets?.[id]?.perSide),sets.map(set=>[Number(set.reps),Number(set.weight),Number(set.rpe)])]),
    Object.entries(session.warmupSets??{}).filter(([,sets])=>sets.length).sort(([a],[b])=>a.localeCompare(b)).map(([id,sets])=>
      [id,sets.map(set=>[Number(set.reps),Number(set.weight),Number(set.rpe)])])
  ]);
  const counts=new Map(),legacyCounts=new Map(),ids=new Set(existing.map(session=>session.sessionId).filter(Boolean));
  for(const session of existing) {
    const signature=key(session);
    counts.set(signature,(counts.get(signature)??0)+1);
    if(!session.sessionId)legacyCounts.set(signature,(legacyCounts.get(signature)??0)+1);
  }
  const added=incoming.filter(session=>{
    const signature=key(session),matches=session.sessionId?legacyCounts:counts,count=matches.get(signature)??0;
    if(count)matches.set(signature,count-1);
    if(session.sessionId&&ids.has(session.sessionId))return false;
    if(session.sessionId)ids.add(session.sessionId);
    return !count;
  });
  return added.length ? [...existing,...added].sort((a,b)=>a.date.localeCompare(b.date)) : existing;
}
