const WEEKDAYS = [1,2,3,4,5,6,0];

export function recommendSplit(answers={}) {
  const days=Number(answers.days)||3;
  if(days<=3) return 'fullBody';
  if(days===4) return 'upperLower';
  if(days===5) return 'pplUpperLower';
  return 'pplTwice';
}

export function recommendationReason(split,experience='beginner') {
  const beginner=experience==='beginner';
  return {
    fullBody:beginner?'reasonFullBodyBeginner':'reasonFullBody',
    upperLower:beginner?'reasonUpperLowerBeginner':'reasonUpperLower',
    pplUpperLower:beginner?'reasonPplUlBeginner':'reasonPplUl',
    pplTwice:beginner?'reasonPplTwiceBeginner':'reasonPplTwice',
  }[split]??'reasonFullBody';
}

const EQUIPMENT={
  gym:null,
  dumbbells:new Set(['dumbbell','bodyweight']),
  bodyweight:new Set(['bodyweight']),
  homeMix:new Set(['dumbbell','bodyweight']),
};
const CANDIDATES={
  chest:['bench','db-bench','incline-db-press','machine-press','incline-machine','pushup','deficit-pushup'],
  back:['row','supported-row','barbell-row','single-cable-row','seated-cable-row','cable-pulldown','wide-pulldown','pull-up','inverted-row'],
  legs:['squat','front-squat','leg-press','hack-squat','split-squat','bodyweight-split','deadlift','db-rdl','db-rdl','sliding-curl'],
  shoulders:['press','machine-shoulder','machine-lateral','cable-lateral','lateral-raise','pike-pushup'],
  arms:['curl','incline-curl','hammer-curl','cable-curl','pushdown','overhead-extension','db-overhead-extension','bodyweight-extension'],
  core:['plank','reverse-crunch','cable-crunch','ab-wheel'],
};
const PREF_ORDER={
  preferMachines:['machine','cable','dumbbell','barbell','bodyweight'],
  avoidBarbell:['dumbbell','machine','cable','bodyweight','barbell'],
  noPreference:['barbell','dumbbell','machine','cable','bodyweight'],
};

function exercisesFor(answers,lookup) {
  const restriction=EQUIPMENT[answers.equipment]??null;
  return group=>CANDIDATES[group].map(id=>lookup(id)).filter(item=>item&&(!restriction||restriction.has(item.equipment))
    && !(answers.preference==='avoidBarbell'&&item.equipment==='barbell'))
    .sort((a,b)=>(PREF_ORDER[answers.preference]??PREF_ORDER.noPreference).indexOf(a.equipment)-(PREF_ORDER[answers.preference]??PREF_ORDER.noPreference).indexOf(b.equipment));
}

const PLAN={
  strength:{sets:3,min:4,max:6,rpe:7.5,rest:150},
  muscle:{sets:3,min:6,max:12,rpe:8,rest:120},
  fitness:{sets:2,min:8,max:12,rpe:7,rest:90},
  weight:{sets:2,min:8,max:12,rpe:7,rest:90},
};
const TYPES={
  fullBody:[
    {key:'fullA',theme:'push',groups:['chest','back','legs','shoulders','core']},
    {key:'fullB',theme:'pull',groups:['chest','back','legs','arms','core']},
    {key:'fullC',theme:'legs',groups:['legs','back','chest','shoulders','core']},
  ],
  upperLower:[
    {key:'upper',theme:'push',groups:['chest','back','chest','shoulders','arms']},
    {key:'lower',theme:'legs',groups:['legs','legs','legs','core']},
  ],
  pplUpperLower:[
    {key:'push',theme:'push',groups:['chest','chest','shoulders','arms']},
    {key:'pull',theme:'pull',groups:['back','back','shoulders','arms']},
    {key:'legs',theme:'legs',groups:['legs','legs','legs','core']},
    {key:'upper',theme:'push',groups:['chest','back','shoulders','arms']},
    {key:'lower',theme:'legs',groups:['legs','legs','legs','core']},
  ],
  pplTwice:[
    {key:'push',theme:'push',groups:['chest','chest','shoulders','arms']},
    {key:'pull',theme:'pull',groups:['back','back','shoulders','arms']},
    {key:'legs',theme:'legs',groups:['legs','legs','legs','core']},
  ],
};
const TITLE={
  fullA:{en:'Full Body A',vi:'Toàn thân A'},fullB:{en:'Full Body B',vi:'Toàn thân B'},fullC:{en:'Full Body C',vi:'Toàn thân C'},
  upper:{en:'Upper Body',vi:'Thân trên'},lower:{en:'Lower Body',vi:'Thân dưới'},
  push:{en:'Push Day',vi:'Buổi đẩy'},pull:{en:'Pull Day',vi:'Buổi kéo'},legs:{en:'Leg Day',vi:'Buổi chân'},
};

export function buildStarterRoutines(answers={},lookup,makeId=()=>crypto.randomUUID()) {
  const split=recommendSplit(answers);
  const typeList=TYPES[split];
  const days=Number(answers.days)||3;
  const schedule=split==='fullBody'?(days===2?[1,4]:[1,3,5]):split==='upperLower'?[1,2,4,5]
    :split==='pplUpperLower'?[1,2,3,5,6]:[1,2,3,4,5,6];
  const dayMap=split==='fullBody'?typeList.map((_,i)=>typeList[i%typeList.length]):typeList;
  const available=exercisesFor(answers,lookup);
  const limit=Number(answers.duration)<=30?4:Number(answers.duration)>=60?6:5;
  const plan=PLAN[answers.goal]??PLAN.muscle;
  return schedule.map((day,index)=>{
    const template=dayMap[index%dayMap.length];
    const seen=new Set(),ids=[];
    for(const group of template.groups) {
      if(ids.length>=limit) break;
      const candidate=available(group).find(item=>!seen.has(item.id));
      if(candidate) {seen.add(candidate.id);ids.push(candidate.id);}
    }
    const targets=Object.fromEntries(ids.map((id,i)=>{
      const item=lookup(id),isolation=['arms','shoulders','core'].includes(item.group)&&i>1;
      const beginner=answers.experience==='beginner';
      const sets=beginner?Math.min(2,isolation?2:plan.sets):Number(answers.duration)<=30?2:isolation?2:plan.sets;
      return [id,{sets,min:plan.min,max:plan.max,rpe:beginner?Math.min(7,plan.rpe):plan.rpe,rest:isolation?75:plan.rest,perSide:false,alternatives:[]}];
    }));
    const names=TITLE[template.key]??TITLE.fullA;
    return {id:`starter-${split}-${index+1}-${makeId()}`,names,day:WEEKDAYS[day-1],theme:template.theme,ids,targets,source:'onboarding'};
  }).filter(routine=>routine.ids.length);
}

export function readRoutineImport(input,lookup) {
  const parsed=typeof input==='string'?JSON.parse(input):input;
  if(parsed?.format!=='fitspace-routine'||parsed.version!==1||!Array.isArray(parsed.routines)||parsed.routines.length<1||parsed.routines.length>14) throw new Error('routine-file');
  const routines=parsed.routines.map(source=>{
    const ids=source?.ids;
    const label=source?.names;
    if(!Array.isArray(ids)||ids.length<1||ids.length>12||new Set(ids).size!==ids.length||ids.some(id=>!lookup(id))) throw new Error('routine-file');
    if(!label||typeof label.en!=='string'||typeof label.vi!=='string'||!label.en.trim()||!label.vi.trim()||label.en.length>70||label.vi.length>70) throw new Error('routine-file');
    if(source.day!==null&&source.day!==undefined&&(!Number.isInteger(source.day)||source.day<0||source.day>6)) throw new Error('routine-file');
    const targets={};
    for(const id of ids) {
      const target=source.targets?.[id]??{};
      const sets=Number(target.sets??3),min=Number(target.min??8),max=Number(target.max??12),rpe=Number(target.rpe??8),rest=Number(target.rest??90);
      if(!Number.isFinite(sets)||sets<1||sets>30||!Number.isFinite(min)||min<1||!Number.isFinite(max)||max<min||max>999||!Number.isFinite(rpe)||rpe<1||rpe>10||!Number.isFinite(rest)||rest<5||rest>600) throw new Error('routine-file');
      targets[id]={sets,min,max,rpe,rest,perSide:Boolean(target.perSide),alternatives:[]};
    }
    return {id:`import-${crypto.randomUUID()}`,names:{en:label.en.trim(),vi:label.vi.trim()},day:source.day??null,theme:['push','pull','legs'].includes(source.theme)?source.theme:'custom',ids,targets,source:'import'};
  });
  return routines;
}
