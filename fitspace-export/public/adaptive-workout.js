const COMPOUND_PATTERNS=new Set(['horizontal_press','incline_press','push_up','dip','vertical_pull','horizontal_pull','overhead_press','squat','single_leg_squat','hip_hinge','hip_extension','loaded_carry']);
const equipmentPresets={gym:null,dumbbells:['dumbbell','bodyweight'],bodyweight:['bodyweight'],homeMix:['dumbbell','bodyweight']};
const overlap=(first=[],second=[])=>first.filter(value=>second.includes(value)).length;
const median=values=>{if(!values.length)return null;const sorted=[...values].sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;};
const normalizeAlternative=value=>typeof value==='string'?{id:value}:{id:value?.id,equipment:value?.equipment};

function performanceFor(history,id) {
  const sessions=history.filter(session=>(session.sets?.[id]??[]).some(set=>set.completed!==false&&(set.kind??set.type??'working')==='working'))
    .sort((a,b)=>String(a.completedAt??a.date??'').localeCompare(String(b.completedAt??b.date??'')));
  const latest=sessions.at(-1);
  const sets=(latest?.sets?.[id]??[]).filter(set=>set.completed!==false&&(set.kind??set.type??'working')==='working');
  return {sessions:sessions.length,date:latest?.date??latest?.completedAt?.slice(0,10)??null,sets};
}

function candidateScore(source,candidate,history,listedIds) {
  const primary=overlap(source.primary,candidate.primary),secondary=overlap(source.secondary,candidate.secondary);
  const samePattern=source.movementPattern===candidate.movementPattern?1:0;
  const sameGroup=source.group===candidate.group?1:0;
  const listed=listedIds.has(candidate.id)?1:0;
  const historyCount=performanceFor(history,candidate.id).sessions;
  return primary*18+secondary*3+samePattern*12+sameGroup*7+listed*5+Math.min(historyCount,5)*.2;
}

function estimateSetSeconds(item,target,history) {
  const prior=performanceFor(history,item.id).sets.map(set=>Number(set.reps)).filter(value=>Number.isFinite(value)&&value>0);
  const repetitions=median(prior)??((Number(target.min)||8)+(Number(target.max)||12))/2;
  return target.measure==='seconds'?repetitions:repetitions*3;
}

export function estimateAdaptiveDuration(items,history=[],location='gym') {
  const transition={gym:65,home:80,outdoors:90,travel:90}[location]??75;
  const seconds=items.reduce((total,item,index)=>{
    const sets=Math.max(0,Number(item.sets??item.target?.sets)||0);
    const work=estimateSetSeconds(item.exercise??item,item.target??{},history);
    const rest=Math.max(0,Number(item.target?.rest)||0);
    return total+sets*work+Math.max(0,sets-1)*rest+(index?transition:0);
  },240);
  return Math.ceil(seconds/60);
}

function itemPriority(item,frequency,index) {
  const muscleValue=item.exercise.primary.reduce((total,muscle)=>total+1/(frequency[muscle]??1),0);
  const compound=COMPOUND_PATTERNS.has(item.exercise.movementPattern);
  return muscleValue*5+(compound?12:0)+(item.exercise.group===item.sourceGroup?4:0)-index*.05;
}

export function generateAdaptiveWorkout(routine,catalog,options={},history=[]) {
  const requestedMinutes=[15,20,30,45,60,90].includes(Number(options.minutes))?Number(options.minutes):45;
  const availableEquipment=[...new Set((options.availableEquipment??[]).filter(value=>catalog.some(item=>item.equipment===value)))];
  const result={routineId:routine.id,minutes:requestedMinutes,items:[],changes:[],availableEquipment,settings:{...options,minutes:requestedMinutes,availableEquipment},estimatedMinutes:0,overBudget:false};
  if(!availableEquipment.length) {result.error='equipment';return result;}
  const lookup=new Map(catalog.map(item=>[item.id,item]));
  const planned=(routine.ids??[]).map((id,index)=>({id,index,exercise:lookup.get(id)})).filter(item=>item.exercise);
  const frequency={};for(const entry of planned)for(const muscle of entry.exercise.primary)frequency[muscle]=(frequency[muscle]??0)+1;
  const used=new Set();
  for(const entry of planned) {
    const source=entry.exercise,baseTarget={sets:3,min:8,max:12,rpe:8,rest:90,...(routine.targets?.[entry.id]??{})};
    let chosen=source;
    if(!availableEquipment.includes(source.equipment)) {
      const listed=[...(baseTarget.alternatives??[]),...(source.alternatives??[])].map(normalizeAlternative).filter(item=>item?.id);
      const listedIds=new Set(listed.map(item=>item.id));
      const candidates=catalog.filter(candidate=>availableEquipment.includes(candidate.equipment)&&!used.has(candidate.id)&&
        (candidate.group===source.group||overlap(source.primary,candidate.primary)>0||candidate.movementPattern===source.movementPattern))
        .sort((a,b)=>candidateScore(source,b,history,listedIds)-candidateScore(source,a,history,listedIds));
      chosen=candidates[0]??null;
      if(!chosen) {result.changes.push({type:'remove',fromId:source.id,reason:'equipment_unavailable'});continue;}
      result.changes.push({type:'swap',fromId:source.id,toId:chosen.id,reason:'equipment_unavailable'});
    }
    if(used.has(chosen.id)) {result.changes.push({type:'remove',fromId:source.id,reason:'duplicate_swap'});continue;}
    used.add(chosen.id);
    const alternativeData=[...(baseTarget.alternatives??[]),...(source.alternatives??[]),...(chosen.alternatives??[])].map(normalizeAlternative).filter(item=>item?.id&&item.id!==chosen.id);
    const availableAlternatives=[...new Set(alternativeData.map(item=>item.id))].filter(id=>availableEquipment.includes(lookup.get(id)?.equipment)).map(id=>({id,...(alternativeData.find(item=>item.id===id)??{})}));
    const chosenPrescription=alternativeData.find(item=>item.id===chosen.id)??{};
    const {id:_alternativeId,equipment:_alternativeEquipment,...overrides}=chosenPrescription;
    const target={...baseTarget,...overrides,equipment:chosen.equipment,measure:chosen.measure,loadMode:chosen.loadMode,alternatives:availableAlternatives};
    const intensityLimit={easy:6.5,moderate:8,challenging:9}[options.intensity]??8;
    target.rpe=Math.min(Number(target.rpe)||8,intensityLimit);
    const selfReported=[Number(options.fatigue)||0,Number(options.soreness)||0].filter(value=>value>=1);
    if(selfReported.length) {
      const highest=Math.max(...selfReported);
      if(highest>=3) target.rpe=Math.max(5,target.rpe-(highest>=4?1:.5));
      if(highest>=4) target.sets=Math.max(1,(Number(target.sets)||3)-1);
    }
    const changes=[];
    if(chosen.id!==source.id) changes.push('equipment_unavailable');
    if(target.rpe<(Number(baseTarget.rpe)||8)) changes.push(selfReported.length?'self_reported_readiness':'intensity_preference');
    if(target.sets<(Number(baseTarget.sets)||3)) changes.push('self_reported_readiness');
    result.items.push({id:chosen.id,fromId:source.id,sourceGroup:source.group,exercise:chosen,target,sets:Math.max(1,Number(target.sets)||3),priority:0,anchor:false,changes,listedAlternatives:availableAlternatives.map(item=>item.id)});
  }
  if(!result.items.length) {result.error='no_compatible_exercises';return result;}
  result.items.forEach((item,index)=>item.priority=itemPriority(item,frequency,index));
  const anchors=result.items.filter(item=>COMPOUND_PATTERNS.has(item.exercise.movementPattern)).slice(0,2);
  anchors.forEach(item=>item.anchor=true);
  const estimate=()=>estimateAdaptiveDuration(result.items.map(item=>({...item,target:item.target,sets:item.sets,exercise:item.exercise})),history,options.location);
  while(estimate()>requestedMinutes) {
    const reducible=result.items.filter(item=>item.sets>1&&!item.anchor).sort((a,b)=>a.priority-b.priority||b.sets-a.sets)[0];
    if(!reducible) break;
    reducible.sets--;reducible.target.sets=reducible.sets;
    if(!reducible.changes.includes('time_sets')) reducible.changes.push('time_sets');
  }
  while(estimate()>requestedMinutes&&result.items.length>1) {
    const removable=result.items.filter(item=>!item.anchor).sort((a,b)=>a.priority-b.priority)[0];
    if(!removable) break;
    result.items=result.items.filter(item=>item!==removable);
    result.changes.push({type:'remove',fromId:removable.fromId,reason:'time_priority'});
  }
  while(estimate()>requestedMinutes) {
    const reducible=result.items.filter(item=>item.sets>1).sort((a,b)=>a.priority-b.priority||b.sets-a.sets)[0];
    if(!reducible) break;
    reducible.sets--;reducible.target.sets=reducible.sets;
    if(!reducible.changes.includes('time_sets')) reducible.changes.push('time_sets');
  }
  result.items=result.items.map(({priority,anchor,...item})=>item);
  result.items.forEach(item=>{for(const reason of item.changes)result.changes.push({type:'adjust',fromId:item.fromId,toId:item.id,reason});});
  result.estimatedMinutes=estimate();
  result.overBudget=result.estimatedMinutes>requestedMinutes;
  return result;
}

