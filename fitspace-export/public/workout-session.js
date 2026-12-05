import {recommendProgression} from './training-progress.js';

export function setKind(set={}) {
  return set.kind??set.type??(set.warmup?'warmup':'working');
}

export function isWorkingSet(set={}) {
  return setKind(set)!=='warmup';
}

export function latestComparableExercise(history,id,target={}) {
  return history.slice().reverse().find(session=>{
    if(!session.sets?.[id]?.some(set=>set.completed!==false&&setKind(set)==='working')) return false;
    return Boolean(session.targets?.[id]?.perSide)===Boolean(target.perSide);
  })??null;
}

const validTarget=(source={},rest=90)=>{
  const measure=source.measure??'reps',minDefault=measure==='seconds'?20:8,maxDefault=measure==='seconds'?60:12;
  const min=Number.isFinite(source.min)&&source.min>0?source.min:minDefault;
  return {sets:Number.isInteger(source.sets)&&source.sets>0?source.sets:3,min,
    max:Number.isFinite(source.max)&&source.max>=min?source.max:Math.max(maxDefault,min),
    rpe:Number.isFinite(source.rpe)?source.rpe:8,rest:Number.isFinite(source.rest)?source.rest:rest,
    perSide:Boolean(source.perSide),measure,loadMode:source.loadMode??'external',equipment:source.equipment,
    alternatives:source.alternatives??[]};
};

const workingSets=sets=>sets?.filter(set=>set.completed!==false&&setKind(set)==='working')??[];

export function createActiveWorkout(routine,history=[],{now=Date.now(),makeId=()=>crypto.randomUUID(),findExercise=()=>null,rest=90,progressionConfig={}}={}) {
  const ids=[...new Set((routine.ids??[]).filter(id=>id&&findExercise(id)))];
  const targets=Object.fromEntries(ids.map(id=>{const item=findExercise(id);return [id,validTarget({...routine.targets?.[id],equipment:item.equipment,measure:routine.targets?.[id]?.measure??item.measure,loadMode:routine.targets?.[id]?.loadMode??item.loadMode,alternatives:routine.targets?.[id]?.alternatives??item.alternatives},rest)];}));
  const sets={},recommendations={};
  for(const id of ids) {
    const target=targets[id],previous=latestComparableExercise(history,id,target),prior=workingSets(previous?.sets?.[id]);
    const suggestion=recommendProgression(history,id,target,findExercise(id),progressionConfig);
    const last=prior.at(-1);
    const load=Number.isFinite(Number(last?.weight))?Number(last.weight):null;
    recommendations[id]=suggestion;
    sets[id]=Array.from({length:target.sets},(_,index)=>{
      const source=prior[Math.min(index,Math.max(0,prior.length-1))];
      return {kind:'working',reps:source?.reps===undefined?'':String(source.reps),
        weight:load===null?(['bodyweight','band'].includes(target.loadMode)?'0':''):String(load),rpe:source?.rpe===undefined?'':String(source.rpe),rir:source?.rir===undefined?'':String(source.rir),completed:false};
    });
  }
  const startedAt=new Date(now).toISOString();
  return {...routine,id:routine.id,routineId:routine.routineId??routine.id,ids,targets,sets,recommendations,
    sessionId:makeId(),startedAt,effortMode:'rpe',swapEvents:[],plannedByActual:{...(routine.plannedByActual??{})},trackCompletion:true};
}

export function validateCompletedSet(set={},effortMode='rpe') {
  const reps=Number(set.reps),weight=Number(set.weight);
  if(set.reps===''||!Number.isInteger(reps)||reps<1||reps>999) return {ok:false,field:'reps'};
  if(set.weight===''||!Number.isFinite(weight)||weight<0||weight>9999) return {ok:false,field:'weight'};
  const field=effortMode==='rir'?'rir':'rpe',value=set[field];
  if(value!==''&&value!==undefined&&value!==null) {
    const number=Number(value);
    if(!Number.isFinite(number)||number<(field==='rir'?0:1)||number>10) return {ok:false,field};
  }
  return {ok:true};
}

export function reorderExercise(session,id,direction) {
  const ids=[...session.ids],index=ids.indexOf(id),next=index+direction;
  if(index<0||next<0||next>=ids.length||![-1,1].includes(direction)) return session;
  [ids[index],ids[next]]=[ids[next],ids[index]];
  return {...session,ids};
}

export function addExerciseToSession(session,id,{findExercise,history=[],rest=90,progressionConfig={}}={}) {
  if(!session||!findExercise(id)||session.ids.includes(id)) return session;
  const item=findExercise(id),ids=[...session.ids,id],targets={...session.targets,[id]:validTarget({equipment:item.equipment,measure:item.measure,loadMode:item.loadMode,alternatives:item.alternatives},rest)};
  const previous=latestComparableExercise(history,id,targets[id]);
  const prior=workingSets(previous?.sets?.[id]);
  const suggestion=recommendProgression(history,id,targets[id],item,progressionConfig);
  const last=prior.at(-1);
  const load=Number.isFinite(Number(last?.weight))?Number(last.weight):null;
  const sets={...session.sets,[id]:Array.from({length:targets[id].sets},(_,index)=>{
    const source=prior[Math.min(index,Math.max(0,prior.length-1))];
    return {kind:'working',reps:source?.reps===undefined?'':String(source.reps),
      weight:load===null?(['bodyweight','band'].includes(targets[id].loadMode)?'0':''):String(load),rpe:source?.rpe===undefined?'':String(source.rpe),rir:source?.rir===undefined?'':String(source.rir),completed:false};
  })};
  return {...session,ids,targets,sets,recommendations:{...session.recommendations,[id]:suggestion}};
}

export function sessionDurationSeconds(session,now=Date.now()) {
  const start=new Date(session?.startedAt??now).getTime();
  return Number.isFinite(start)?Math.max(0,Math.floor((Number(now)-start)/1000)):0;
}

const loggedSet=(set,kind)=>({
  reps:Number(set.reps),weight:Number(set.weight),
  ...(set.rpe!==''&&set.rpe!==undefined?{rpe:Number(set.rpe)}:{}),
  ...(set.rir!==''&&set.rir!==undefined?{rir:Number(set.rir)}:{}),
  kind,setId:set.setId,completed:true,
});

function externalWork(session,findExercise) {
  return Object.entries(session.sets??{}).flatMap(([id,sets])=>{
    const exercise=findExercise(id),target=session.targets?.[id]??{};
    const mode=target.loadMode??exercise?.loadMode??(exercise?.equipment==='bodyweight'?'bodyweight':'external');
    if(mode!=='external'||(target.measure??exercise?.measure)==='seconds')return [];
    return sets.filter(set=>set.completed!==false&&setKind(set)!=='warmup'&&Number(set.reps)>0&&Number(set.weight)>0)
      .map(set=>({id,set,perSide:target.perSide===true}));
  });
}
const externalTotal=sets=>sets.reduce((sum,{set,perSide})=>sum+Number(set.weight)*Number(set.reps)*(perSide?2:1),0);
export function analyzeWorkout(session,history=[],findExercise=()=>null) {
  const counts={working:0,drop:0,warmup:0};
  for(const rows of Object.values(session.sets??{}))for(const set of rows) {
    if(set.completed!==false&&Number(set.reps)>0)counts[setKind(set)]++;
  }
  for(const rows of Object.values(session.warmupSets??{}))counts.warmup+=rows.filter(set=>set.completed!==false&&Number(set.reps)>0).length;
  const work=externalWork(session,findExercise),volume=externalTotal(work),best=new Map(),prByExercise={};
  const relevant=new Set(work.map(({id})=>id));
  for(const old of history)for(const {id,set} of externalWork(old,findExercise)) {
    if(relevant.has(id))best.set(id,Math.max(best.get(id)??0,Number(set.weight)));
  }
  for(const {id,set} of work) {
    const weight=Number(set.weight);
    if(weight>Math.max(best.get(id)??0,prByExercise[id]?.weight??0))prByExercise[id]={id,weight,reps:Number(set.reps)};
  }
  const routineId=session.routineId??session.id;
  const previous=history.findLast(item=>(item.routineId??item.id)===routineId)??null;
  const previousVolume=previous?externalTotal(externalWork(previous,findExercise)):null;
  return {workingSets:counts.working,dropSets:counts.drop,warmupSets:counts.warmup,volume,prByExercise,previous,
    previousVolume,volumeChange:previousVolume===null?null:volume-previousVolume,
    durationSeconds:Number.isFinite(session.durationSeconds)?session.durationSeconds:sessionDurationSeconds(session,session.completedAt??Date.now())};
}

export function completeWorkoutSession(session,history=[],{now=Date.now(),findExercise=()=>null}={}) {
  if(!session) return {ok:false,error:'missing'};
  if(history.some(item=>item.sessionId&&item.sessionId===session.sessionId)) return {ok:false,error:'duplicate'};
  const sets={},warmupSets={};let total=0,invalid=null;
  for(const [id,list] of Object.entries(session.sets??{})) for(let index=0;index<list.length;index++) {
    const set=list[index];
    if(!set.completed) continue;
    const checked=validateCompletedSet(set,session.effortMode);
    if(!checked.ok) {invalid={exerciseId:id,index,field:checked.field};break;}
    const kind=setKind(set),map=kind==='warmup'?warmupSets:sets;
    map[id]??=[];map[id].push(loggedSet(set,kind));total++;
  }
  if(invalid) return {ok:false,error:'invalid',invalid};
  if(total===0) return {ok:false,error:'empty'};
  const completedAt=new Date(now).toISOString();
  const saved={...session,sets,warmupSets,completedAt,date:new Intl.DateTimeFormat('sv-SE').format(new Date(now)),durationSeconds:sessionDurationSeconds(session,now)};
  const stats=analyzeWorkout(saved,history,findExercise);
  return {ok:true,session:saved,history:[...history,saved],active:null,deadline:0,restSetId:null,stats};
}
