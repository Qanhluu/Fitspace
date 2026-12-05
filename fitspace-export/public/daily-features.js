export function quickWorkout(routine,minutes,fallbackRest) {
  const items=routine.ids.map(id=>({
    id,rest:routine.targets?.[id]?.rest??fallbackRest,sets:routine.targets?.[id]?.sets??1,perSide:routine.targets?.[id]?.perSide
  }));
  const seconds=()=>300+items.reduce((total,item)=>total+120+item.sets*(item.perSide?75:45)+Math.max(0,item.sets-1)*item.rest,0);
  while(seconds()>minutes*60) {
    const reducible=items.findLastIndex((item,index)=>index>=2 && item.sets>1);
    if(reducible>=0) items[reducible].sets--;
    else if(items.length>2) items.pop();
    else {
      const last=items.findLastIndex(item=>item.sets>1);
      if(last>=0) items[last].sets--;
      else if(items.length>1) items.pop();
      else break;
    }
  }
  return {items,estimated:Math.ceil(seconds()/60)};
}

export function weeklyImprovements(recent, earlier) {
  const compare = sets=>{
    if(!sets?.length || sets.some(set=>Number(set.weight)<=0 || Number(set.reps)<=0)) return null;
    const weight=Number(sets[0].weight);
    return sets.every(set=>Number(set.weight)===weight)
      ? {weight,count:sets.length,reps:sets.reduce((sum,set)=>sum+Number(set.reps),0)} : null;
  };
  const base=new Map(),found=new Map();
  for(const session of earlier) for(const [id,sets] of Object.entries(session.sets)) {
    const sample=compare(sets);
    if(sample) base.set(JSON.stringify([id,sample.weight,sample.count,Boolean(session.targets?.[id]?.perSide)]),sample);
  }
  for(const session of recent) for(const [id,sets] of Object.entries(session.sets)) {
    const sample=compare(sets);
    if(!sample) continue;
    const old=base.get(JSON.stringify([id,sample.weight,sample.count,Boolean(session.targets?.[id]?.perSide)]));
    if(old && sample.reps>old.reps) {
      const gain=sample.reps-old.reps;
      if(!found.has(id)||found.get(id).gain<gain) found.set(id,{id,weight:sample.weight,from:old.reps,to:sample.reps,gain});
    }
  }
  return [...found.values()].sort((a,b)=>b.gain-a.gain);
}

export function weightTrend(end,weights,meals) {
  const endDate=new Date(end+'T12:00:00');
  const totals=new Map();
  for(const meal of meals) if(meal.kcal!==null) totals.set(meal.date,(totals.get(meal.date)??0)+meal.kcal);
  const series=Array.from({length:7},(_,i)=>{
    const d=new Date(endDate);
    d.setDate(d.getDate()-6+i);
    const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    return {date,weight:weights[date]??null,kcal:totals.get(date)??null};
  });
  const logged=series.filter(day=>day.weight!==null);
  return {series,count:logged.length,average:logged.length?logged.reduce((sum,day)=>sum+day.weight,0)/logged.length:null};
}

export function adaptRoutine(routine,mode,lookup) {
  if(mode==='gym') return routine;
  const allowed=mode==='dumbbell'?['dumbbell','bodyweight']:['bodyweight'];
  const reserved=new Set(routine.ids.filter(id=>allowed.includes(lookup(id)?.equipment)));
  const targets={},plannedByActual={},ids=[];
  for(const original of routine.ids) {
    const target=routine.targets?.[original];
    const choice=reserved.has(original)?{id:original}:target?.alternatives?.find(item=>
      !reserved.has(item.id)&&allowed.includes(lookup(item.id)?.equipment));
    if(!choice) continue;
    const {id,...options}=choice;
    ids.push(id);reserved.add(id);
    if(target) targets[id]={...target,...options,alternatives:(target.alternatives??[]).filter(item=>
      item.id!==id&&allowed.includes(lookup(item.id)?.equipment))};
    if(id!==original) plannedByActual[id]=original;
  }
  return {...routine,ids,targets,plannedByActual};
}
