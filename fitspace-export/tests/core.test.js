import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.ASSETS = {};
const [exerciseData, dictionaries, account, nutrition, model, progress, features, backups, movement, workerModule, dashboardData, onboarding, workoutSession, exerciseLibrary, adaptiveWorkout, progressAnalytics, foodData] = await Promise.all([
  import('../public/exercises.js'), import('../public/i18n.js'), import('../public/account.js'), import('../public/nutrition.js'),
  import('../public/nutrition-model.js'), import('../public/training-progress.js'), import('../public/daily-features.js'), import('../public/history-backup.js'), import('../public/movement.js'), import('../server/worker.js'), import('../public/today-dashboard.js'), import('../public/onboarding.js'), import('../public/workout-session.js'), import('../public/exercise-library.js'), import('../public/adaptive-workout.js'), import('../public/progress-analytics.js'), import('../public/nutrition-foods.js'),
]);
const { exercises, presets, pplUlPresets } = exerciseData;
const { en, vi } = dictionaries;
const { accountText } = account;
const { nutritionText } = nutrition;
const {readProgressBodyData,saveProgressBodyEntry}=nutrition;
const { nutritionTargets, intakeTotals } = model;
const {mealNutrition,weeklyNutrition,normalizedNutritionData}=model;
const {nutritionFoods,searchNutritionFoods}=foodData;
const { latestExercise, overloadSuggestion, recommendProgression, defaultProgressionConfig, weeklyMuscleSets } = progress;
const { quickWorkout, adaptRoutine } = features;
const { mergeHistory, readHistoryBackup } = backups;
const { move } = movement;
const { default: worker } = workerModule;
const { weekCalendar, weeklyTrainingSummary, nextScheduledWorkout, missedScheduledWorkouts, recentPersonalRecords, recoveryEntryForToday } = dashboardData;
const {recommendSplit,recommendationReason,buildStarterRoutines,readRoutineImport}=onboarding;
const {createActiveWorkout,validateCompletedSet,reorderExercise,addExerciseToSession,sessionDurationSeconds,completeWorkoutSession}=workoutSession;
const {movementPatternKeys,supportedEquipment,matchesExerciseFilters,normalizeExerciseSearch,createCustomExercise}=exerciseLibrary;
const {generateAdaptiveWorkout,estimateAdaptiveDuration}=adaptiveWorkout;
const {filterProgressSessions,trainingMetrics,muscleSetBalance,exerciseProgressSeries,personalRecordEvents,durationSeries}=progressAnalytics;
const contrastRatio = (first,second) => {
  const luminance = color => {
    const channels=color.match(/[a-f\d]{2}/gi).map(value=>parseInt(value,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
    return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
  };
  const values=[luminance(first),luminance(second)].sort((a,b)=>b-a);
  return (values[0]+.05)/(values[1]+.05);
};

const ids = new Set(exercises.map(item => item.id));
const findExercise = id => exercises.find(item => item.id === id);

test('exercise catalog and sample routines keep stable, localized references', () => {
  assert.equal(exercises.length, 123);
  assert.equal(ids.size, exercises.length, 'exercise IDs must be unique');
  for (const item of exercises) {
    assert.equal(item.en.length, 4, `${item.id}: English guide shape`);
    assert.equal(item.vi.length, 4, `${item.id}: Vietnamese guide shape`);
    assert.ok(item.en.every(part => typeof part === 'string' || (Array.isArray(part) && part.every(step => typeof step === 'string'))), `${item.id}: English guide content`);
    assert.ok(item.vi.every(part => typeof part === 'string' || (Array.isArray(part) && part.every(step => typeof step === 'string'))), `${item.id}: Vietnamese guide content`);
    assert.ok(item.primary.length, `${item.id}: primary muscle group`);
    assert.ok(movementPatternKeys.includes(item.movementPattern), `${item.id}: movement pattern`);
    assert.ok(['beginner','intermediate','advanced'].includes(item.difficulty), `${item.id}: difficulty`);
    assert.ok(item.alternatives.length > 0, `${item.id}: relevant alternatives`);
    for(const alternative of item.alternatives) assert.ok(ids.has(alternative.id), `${item.id}: alternative ${alternative.id} resolves`);
    assert.equal(item.media, null, `${item.id}: no unlicensed or invented demonstration media`);
  }
  for(const oldId of ['bench','squat','row','press','curl','pull-up','pushup','cable-fly','hanging-leg-raise']) assert.ok(ids.has(oldId), `preserve existing stable ID ${oldId}`);
  for(const item of exercises) assert.notEqual(item.en[1]?.[0], 'Set up in a stable position.', `${item.id}: specific setup instruction`);
  for (const routine of [...presets, ...pplUlPresets]) {
    assert.ok(routine.names?.en && routine.names?.vi, `${routine.id}: bilingual routine name`);
    for (const id of routine.ids) assert.ok(ids.has(id), `${routine.id}: unknown exercise ${id}`);
  }
});

test('exercise library search handles English, accented and unaccented Vietnamese with combined filters',()=>{
  assert.equal(normalizeExerciseSearch('Đẩy ngực ngang'), 'day nguc ngang');
  const bench=findExercise('bench');
  assert.ok(matchesExerciseFilters(bench,{query:'Bench Press'}));
  assert.ok(matchesExerciseFilters(bench,{query:'Đẩy ngực ngang'}));
  assert.ok(matchesExerciseFilters(bench,{query:'day nguc ngang'}));
  assert.ok(matchesExerciseFilters(bench,{muscles:['pec','tri'],equipment:['barbell','dumbbell'],difficulty:['intermediate']}));
  assert.equal(matchesExerciseFilters(bench,{muscles:['calf'],equipment:['barbell']}),false);
  const kettlebell=exercises.find(item=>item.equipment==='kettlebell');
  const band=exercises.find(item=>item.equipment==='resistance-band');
  assert.ok(kettlebell&&band&&supportedEquipment.includes('kettlebell')&&supportedEquipment.includes('resistance-band'));
});

test('custom exercise validates bilingual guidance and remains outside the shared catalog',()=>{
  const source={nameEn:'Band Chest Press',nameVi:'Đẩy ngực với dây kháng lực',group:'chest',equipment:'resistance-band',movementPattern:'horizontal_press',difficulty:'beginner',primary:['pec'],secondary:['tri'],
    stepsEn:'Anchor the band behind you.\nPress forward with a steady trunk.',stepsVi:'Neo dây phía sau người.\nĐẩy tay ra trước, giữ thân ổn định.',breathingEn:'Exhale as you press.',breathingVi:'Thở ra khi đẩy.',mistakesEn:'Do not let the band pull your shoulders forward.',mistakesVi:'Không để dây kéo vai ra trước.',alternatives:[{id:'db-bench',equipment:'dumbbell'}]};
  const before=exercises.length;
  const custom=createCustomExercise(source,'custom-test-exercise-01',exercises);
  assert.equal(custom.custom,true);
  assert.equal(custom.loadMode,'band');
  assert.equal(custom.alternatives[0].id,'db-bench');
  assert.equal(exercises.length,before,'creation must not mutate the global exercise database');
  assert.throws(()=>createCustomExercise({...source,stepsVi:'Chỉ một bước.'},'custom-test-exercise-02',exercises));
  assert.throws(()=>createCustomExercise({...source,primary:['unknown-muscle']},'custom-test-exercise-03',exercises));
  assert.throws(()=>createCustomExercise(source,'bench',exercises));
});

test('adaptive workout uses available equipment swaps while retaining the source routine unchanged',()=>{
  const source=presets.find(item=>item.ids.includes('bench'));
  const routine={...source,ids:['bench'],targets:{bench:{sets:3,min:6,max:10,rpe:8,rest:120,alternatives:[{id:'db-bench',equipment:'dumbbell'}]}}};
  const snapshot=JSON.stringify(routine);
  const result=generateAdaptiveWorkout(routine,exercises,{minutes:45,location:'home',intensity:'moderate',availableEquipment:['dumbbell','bodyweight']},[]);
  assert.equal(result.items[0].id,'db-bench');
  assert.equal(result.items[0].fromId,'bench');
  assert.ok(result.changes.some(change=>change.type==='swap'&&change.fromId==='bench'&&change.toId==='db-bench'));
  assert.equal(JSON.stringify(routine),snapshot,'generating a variation must not mutate its saved routine');
  assert.equal(generateAdaptiveWorkout(routine,exercises,{availableEquipment:[]},[]).error,'equipment');
});

test('adaptive workout prunes lower-priority volume for time and estimates work, rests and transitions',()=>{
  const source=presets.find(item=>item.ids.includes('bench'));
  const routine={...source,ids:['bench','press','cable-fly','cable-lateral','overhead-extension'],targets:Object.fromEntries(['bench','press','cable-fly','cable-lateral','overhead-extension'].map(id=>[id,{sets:4,min:8,max:12,rpe:8,rest:180}]))};
  const before=JSON.stringify(routine),result=generateAdaptiveWorkout(routine,exercises,{minutes:15,location:'gym',intensity:'moderate',availableEquipment:supportedEquipment},[]);
  assert.ok(result.items.length>0);
  assert.ok(result.estimatedMinutes<=15,'time estimate should be met when a safe shorter version is feasible');
  assert.ok(result.changes.some(change=>change.reason==='time_sets'||change.reason==='time_priority'));
  assert.equal(JSON.stringify(routine),before);
  const oneSet=[{id:'bench',exercise:findExercise('bench'),sets:1,target:{sets:1,min:8,max:12,rest:0,measure:'reps'}}];
  const withRest=estimateAdaptiveDuration([{...oneSet[0],sets:3,target:{...oneSet[0].target,rest:120}}],[],'gym');
  const noRest=estimateAdaptiveDuration([{...oneSet[0],sets:3,target:{...oneSet[0].target,rest:0}}],[],'gym');
  assert.ok(withRest>noRest,'rest periods must contribute to the estimate');
});

test('adaptive workout uses logged performance and self-reported readiness without a recovery score',()=>{
  const routine={id:'test',ids:['bench'],targets:{bench:{sets:4,min:8,max:12,rpe:8,rest:90}}};
  const history=[{date:'2026-12-03',sets:{bench:[{reps:15,weight:40,kind:'working',completed:true}]}}];
  const defaultPlan=generateAdaptiveWorkout(routine,exercises,{minutes:45,location:'home',intensity:'moderate',availableEquipment:['barbell']},[]);
  const historyPlan=generateAdaptiveWorkout(routine,exercises,{minutes:45,location:'home',intensity:'moderate',availableEquipment:['barbell']},history);
  assert.ok(historyPlan.estimatedMinutes>defaultPlan.estimatedMinutes,'logged repetitions inform duration estimates');
  const selfReport=generateAdaptiveWorkout(routine,exercises,{minutes:45,location:'home',intensity:'easy',fatigue:'5',soreness:'4',availableEquipment:['barbell']},history);
  assert.equal(selfReport.items[0].sets,3);
  assert.ok(selfReport.items[0].target.rpe<defaultPlan.items[0].target.rpe);
  const lowSelfReport=generateAdaptiveWorkout(routine,exercises,{minutes:45,location:'home',intensity:'moderate',fatigue:'1',soreness:'2',availableEquipment:['barbell']},history);
  assert.equal(lowSelfReport.items[0].sets,4,'low self-reported fatigue/soreness should not reduce planned sets');
  assert.equal(lowSelfReport.items[0].target.rpe,defaultPlan.items[0].target.rpe);
  assert.equal(Object.hasOwn(selfReport,'recoveryScore'),false,'no medical or synthetic readiness score is produced');
});

test('adaptive workout is reachable from Today and Train and is offline-cached',async()=>{
  const [app,worker]=await Promise.all([readFile(new URL('../public/app.js',import.meta.url),'utf8'),readFile(new URL('../public/sw.js',import.meta.url),'utf8')]);
  assert.match(app,/btn\('adaptWorkout','adapt:'\+item\.id/);
  assert.match(app,/btn\('adaptWorkout','adaptSelected','accent'\)/);
  assert.match(app,/case 'adaptiveAccept'/);
  assert.match(app,/case 'adaptiveReject'/);
  assert.match(worker,/\.\/adaptive-workout\.js/);
});

test('all keys in each localized UI dictionary have non-empty English and Vietnamese copy', () => {
  for (const [name, enDict, viDict] of [
    ['app', en, vi],
    ['account', accountText.en, accountText.vi],
    ['nutrition', nutritionText.en, nutritionText.vi],
  ]) {
    assert.deepEqual(Object.keys(viDict).sort(), Object.keys(enDict).sort(), `${name}: locale key parity`);
    for (const [key, value] of Object.entries(enDict)) {
      assert.equal(typeof value, 'string', `${name}.${key}: English string`);
      assert.ok(value.trim(), `${name}.${key}: English copy is not empty`);
      assert.ok(viDict[key].trim(), `${name}.${key}: Vietnamese copy is not empty`);
    }
  }
});

test('nutrition model validates profile inputs, calculates targets and totals logged meals', () => {
  const profile = { age: 30, height: 170, weight: 70, sex: 'female', activity: 'moderate', deficit: 10, protein: 30, carbs: 40, fat: 30 };
  const result = nutritionTargets(profile);
  assert.ok(result);
  assert.ok(result.target <= result.tdee);
  assert.ok(result.reduction >= 0 && result.reduction <= 500);
  assert.equal(nutritionTargets({ ...profile, protein: 25 }), null, 'macro percentages must sum to 100');
  assert.deepEqual(intakeTotals([{ kcal: 500, protein: 20, carbs: 50, fat: 10 }]), {
    kcal: 500, protein: 20, carbs: 50, fat: 10, unlogged: 0, incompleteMacros: 0,
  });
});

test('nutrition logs convert household portions, track real logged days, and migrate old records intact',()=>{
  assert.deepEqual(mealNutrition({amount:1,unit:'serving',servingGrams:150,kcal:130,protein:2.7,carbs:28.2,fat:.3}),{gramEquivalent:150,kcal:195,protein:4.1,carbs:42.3,fat:.5});
  assert.equal(mealNutrition({amount:0,unit:'g',kcal:100}),null);
  const rows=weeklyNutrition([{date:'2026-12-04',kcal:500,protein:25,carbs:45,fat:12}], '2026-12-04');
  assert.equal(rows.length,7);assert.equal(rows[6].kcal,500);assert.equal(rows[0].logged,false);
  const migrated=normalizedNutritionData({profile:null,meals:[{id:'old',date:'2026-12-04',name:'Bún',servings:2,perServing:{kcal:400,protein:20,carbs:60,fat:8},kcal:800,protein:40,carbs:120,fat:16}]});
  assert.equal(migrated.meals[0].kcal,800);assert.equal(migrated.meals[0].mealType,'snacks');assert.equal(migrated.meals[0].per100.kcal,400);
});

test('nutrition catalogue provides bilingual accent-insensitive Vietnamese search and honest source labels',()=>{
  assert.ok(searchNutritionFoods('pho bo').some(food=>food.id==='pho-bo'));
  assert.ok(searchNutritionFoods('banh mi').some(food=>food.id==='banh-mi'));
  assert.ok(searchNutritionFoods('cơm').some(food=>food.vi.includes('Cơm')));
  const rice=nutritionFoods.find(food=>food.id==='usda-rice-cooked');
  assert.equal(rice.verified,true);assert.match(rice.url,/fdc\.nal\.usda\.gov/);
  assert.ok(nutritionFoods.filter(food=>food.id!=='usda-rice-cooked').every(food=>food.verified===false));
});

test('history import validates records, rejects malformed dates and merges duplicate sessions once', () => {
  const sample = { date: '2026-12-04', sets: { bench: [{ reps: 8, weight: 50, rpe: 8 }] } };
  const text = JSON.stringify({ format: 'fitspace-history', version: 1, history: [sample, sample] });
  const imported = readHistoryBackup(text, id => ids.has(id));
  assert.equal(imported.length, 2);
  assert.equal(mergeHistory([], imported).length, 2, 'identical sessions on the same day are retained as separate workouts');
  assert.equal(mergeHistory(imported, imported).length, 2, 're-import does not duplicate workouts');
  assert.throws(() => readHistoryBackup(JSON.stringify({ format: 'fitspace-history', version: 1, history: [{ ...sample, date: '2026-02-30' }] }), id => ids.has(id)));
  assert.throws(() => readHistoryBackup(JSON.stringify({ format: 'fitspace-history', version: 1, history: [{ ...sample, sets: { unknown: sample.sets.bench } }] }), id => ids.has(id)));
});

test('training helpers use most recent exercise data and only suggest conservative progression', () => {
  const history = [
    ...['2026-12-01','2026-12-03'].map(date=>({date,targets:{bench:{sets:2,min:6,max:8,rpe:8,equipment:'barbell',perSide:false}},sets:{bench:[{reps:8,weight:50,rpe:8},{reps:8,weight:50,rpe:8}]}})),
  ];
  assert.equal(latestExercise(history, 'bench'), history[1]);
  assert.equal(overloadSuggestion(history[1], 'bench', { sets: 2, min:6, max: 8, rpe: 8 }, 'barbell',history)?.next, 52.5);
  assert.equal(overloadSuggestion(history[1], 'bench', { sets: 2, max: 8, rpe: 7 }, 'barbell'), null);
  assert.equal(overloadSuggestion(history[1], 'bench', { sets: 2,min:6,max:8,rpe:8 }, 'barbell'), null, 'the compatibility helper does not infer a second session');
  assert.deepEqual(weeklyMuscleSets([{ sets: { bench: [{ reps: 8, completed: true }, { reps: 8, completed: false }] } }], findExercise).chest, 1);
});

const progressionSession=(id,date,reps,effort=8,{equipment='barbell',weight=50,min=6,max=8,measure='reps',loadMode='external',perSide=false,kind='working'}={})=>({
  date,targets:{[id]:{sets:reps.length,min,max,rpe:8,equipment,measure,loadMode,perSide}},
  sets:{[id]:reps.map((value,index)=>({kind,reps:value,weight,rpe:effort,completed:true,setId:`${date}-${index}`}))},
});
const progressionTarget=(overrides={})=>({sets:2,min:6,max:8,rpe:8,equipment:'barbell',measure:'reps',loadMode:'external',perSide:false,...overrides});

test('double progression requires two comparable top-range sessions with acceptable recorded effort',()=>{
  const history=[progressionSession('bench','2026-12-01',[8,8]),progressionSession('bench','2026-12-03',[8,8])];
  const rec=recommendProgression(history,'bench',progressionTarget(),{equipment:'barbell'});
  assert.equal(rec.status,'increase');assert.equal(rec.suggestedWeight,52.5);assert.deepEqual(rec.suggestedReps,[6,6]);
  assert.equal(rec.reasonKey,'progression_reason_increase');assert.equal(rec.previousPerformance.weight,50);assert.equal(rec.previousPerformance.reps.length,2);
  assert.equal(recommendProgression(history.slice(-1),'bench',progressionTarget(),{equipment:'barbell'}).status,'maintain','one session is never enough');
  const withRir=history.map(session=>({...session,sets:{bench:session.sets.bench.map(set=>({reps:set.reps,weight:set.weight,rir:2,completed:true}))}}));
  assert.equal(recommendProgression(withRir,'bench',progressionTarget(),{equipment:'barbell'}).status,'increase','RIR is an accepted effort signal');
  const high=[progressionSession('bench','2026-12-01',[8,8]),progressionSession('bench','2026-12-03',[8,8],9)];
  assert.notEqual(recommendProgression(high,'bench',progressionTarget(),{equipment:'barbell'}).status,'increase');
});

test('double progression holds weight and builds reps before the upper bound; missing effort blocks load increase',()=>{
  const partial=[progressionSession('bench','2026-12-03',[7,6],7)];
  const rec=recommendProgression(partial,'bench',progressionTarget(),{equipment:'barbell'});
  assert.equal(rec.status,'maintain');assert.equal(rec.suggestedWeight,50);assert.deepEqual(rec.suggestedReps,[8,7]);
  const missing=progressionSession('bench','2026-12-03',[8,8],null);
  missing.sets.bench.forEach(set=>delete set.rpe);
  const noEffort=recommendProgression([missing,missing],'bench',progressionTarget(),{equipment:'barbell'});
  assert.equal(noEffort.status,'maintain');assert.equal(noEffort.reasonKey,'progression_reason_effort_missing');
  const ignored=[progressionSession('bench','2026-12-01',[8,8]),progressionSession('bench','2026-12-03',[8,8])];
  ignored[1].sets.bench[1].kind='drop';
  assert.equal(recommendProgression(ignored,'bench',progressionTarget(),{equipment:'barbell'}).status,'maintain','drop sets never count as planned working sets');
});

test('progression cautions on unusually high effort or falling reps, without rewriting history',()=>{
  const history=[progressionSession('bench','2026-12-01',[8,8],7),progressionSession('bench','2026-12-03',[7,6],9)];
  const before=structuredClone(history);
  const rec=recommendProgression(history,'bench',progressionTarget(),{equipment:'barbell'});
  assert.equal(rec.status,'reduce');assert.equal(rec.suggestedWeight,47.5);assert.equal(rec.reasonKey,'progression_reason_high_effort');
  assert.deepEqual(history,before,'recommendations are derived and never mutate completed records');
  const declining=[progressionSession('bench','2026-12-01',[8,8]),progressionSession('bench','2026-12-03',[7,8])];
  const held=recommendProgression(declining,'bench',progressionTarget(),{equipment:'barbell'});
  assert.equal(held.status,'maintain');assert.equal(held.suggestedWeight,50);assert.equal(held.reasonKey,'progression_reason_decline');
});

test('equipment increments use the smallest available step and respect configured increments',()=>{
  const history=[progressionSession('bench','2026-12-01',[8,8]),progressionSession('bench','2026-12-03',[8,8])];
  const rec=recommendProgression(history,'bench',progressionTarget(),{equipment:'barbell',availableIncrements:[2.5,1.25,5]});
  assert.equal(rec.increment,1.25);assert.equal(rec.suggestedWeight,51.25);
  const configured=recommendProgression(history,'bench',progressionTarget(),{equipment:'barbell'}, {...defaultProgressionConfig,increments:{...defaultProgressionConfig.increments,barbell:1.5}});
  assert.equal(configured.suggestedWeight,51.5);
  const cable=[progressionSession('cable-row','2026-12-01',[8,8],8,{equipment:'cable'}),progressionSession('cable-row','2026-12-03',[8,8],8,{equipment:'cable'})];
  assert.equal(recommendProgression(cable,'cable-row',progressionTarget({equipment:'cable'}),{equipment:'cable'}).suggestedWeight,51.25);
});

test('exercise identity, rep scheme, equipment and unilateral setup define comparable history',()=>{
  const source=[progressionSession('barbell-bench','2026-12-01',[8,8]),progressionSession('barbell-bench','2026-12-03',[8,8])];
  assert.equal(recommendProgression(source,'dumbbell-bench',progressionTarget({equipment:'dumbbell'}),{equipment:'dumbbell'}).status,'insufficient','a Smart Swap uses the substitute’s own history');
  const substitute=[progressionSession('dumbbell-bench','2026-12-01',[8,8],8,{equipment:'dumbbell',weight:20}),progressionSession('dumbbell-bench','2026-12-03',[8,8],8,{equipment:'dumbbell',weight:20})];
  assert.equal(recommendProgression(substitute,'dumbbell-bench',progressionTarget({equipment:'dumbbell'}),{equipment:'dumbbell'}).suggestedWeight,21);
  const changedScheme=[progressionSession('bench','2026-12-01',[8,8]),progressionSession('bench','2026-12-03',[8,8])];
  changedScheme[1].targets.bench.max=10;
  assert.equal(recommendProgression(changedScheme,'bench',progressionTarget(),{equipment:'barbell'}).status,'maintain');
  changedScheme[1].targets.bench.max=8;changedScheme[1].targets.bench.perSide=true;
  assert.equal(recommendProgression(changedScheme,'bench',progressionTarget(),{equipment:'barbell'}).status,'maintain');
});

test('bodyweight, assisted and timed exercises use their own progression rules',()=>{
  const body=[progressionSession('pullup','2026-12-01',[12,12],8,{equipment:'bodyweight',weight:0,loadMode:'bodyweight',max:12}),progressionSession('pullup','2026-12-03',[12,12],8,{equipment:'bodyweight',weight:0,loadMode:'bodyweight',max:12})];
  const bodyRec=recommendProgression(body,'pullup',progressionTarget({equipment:'bodyweight',max:12,loadMode:'bodyweight'}),{equipment:'bodyweight',loadMode:'bodyweight'});
  assert.equal(bodyRec.status,'maintain');assert.equal(bodyRec.suggestedWeight,null);assert.equal(bodyRec.canIncrease,false);
  const assisted=[progressionSession('assisted-pullup','2026-12-01',[8,8],8,{equipment:'machine',weight:30,loadMode:'assistance'}),progressionSession('assisted-pullup','2026-12-03',[8,8],8,{equipment:'machine',weight:30,loadMode:'assistance'})];
  const assistRec=recommendProgression(assisted,'assisted-pullup',progressionTarget({equipment:'machine',loadMode:'assistance'}),{equipment:'machine',loadMode:'assistance'});
  assert.equal(assistRec.status,'increase');assert.equal(assistRec.suggestedWeight,27.5);
  const timed=[progressionSession('plank','2026-12-01',[60,60],8,{equipment:'bodyweight',weight:0,min:20,max:60,measure:'seconds',loadMode:'bodyweight'}),progressionSession('plank','2026-12-03',[60,60],8,{equipment:'bodyweight',weight:0,min:20,max:60,measure:'seconds',loadMode:'bodyweight'})];
  const timeRec=recommendProgression(timed,'plank',progressionTarget({equipment:'bodyweight',min:20,max:60,measure:'seconds',loadMode:'bodyweight'}),{equipment:'bodyweight',measure:'seconds',loadMode:'bodyweight'});
  assert.equal(timeRec.status,'increase');assert.deepEqual(timeRec.suggestedReps,[65,65]);assert.equal(timeRec.suggestedWeight,0);assert.equal(timeRec.reasonKey,'progression_reason_time_increase');
  const longer=[progressionSession('plank','2026-12-05',[65,65],8,{equipment:'bodyweight',weight:0,min:20,max:60,measure:'seconds',loadMode:'bodyweight'}),progressionSession('plank','2026-12-07',[65,65],8,{equipment:'bodyweight',weight:0,min:20,max:60,measure:'seconds',loadMode:'bodyweight'})];
  assert.deepEqual(recommendProgression(longer,'plank',progressionTarget({equipment:'bodyweight',min:20,max:60,measure:'seconds',loadMode:'bodyweight'}),{equipment:'bodyweight',measure:'seconds',loadMode:'bodyweight'}).suggestedReps,[70,70]);
});

test('active workout pre-fills the latest comparable session and conservatively suggests progression', () => {
  const routine={id:'push',routineId:'push',ids:['bench','row'],targets:{
      bench:{sets:2,min:6,max:8,rpe:8,rest:150},row:{sets:2,min:8,max:12,rpe:8,rest:90},
  }};
  const history=[
    {sessionId:'old',routineId:'push',date:'2026-12-01',targets:{bench:{sets:2,min:6,max:8,rpe:8,equipment:'barbell',perSide:false},row:{perSide:false}},sets:{
      bench:[{weight:45,reps:8,rpe:7},{weight:45,reps:8,rpe:8}],row:[{weight:30,reps:10,rpe:8}],
    }},
    {sessionId:'new',routineId:'push',date:'2026-12-02',targets:{bench:{sets:2,min:6,max:8,rpe:8,equipment:'barbell',perSide:false}},sets:{bench:[{weight:45,reps:8,rpe:7},{weight:45,reps:8,rpe:8}]}},
    {sessionId:'newer-dumbbell',routineId:'other',date:'2026-12-03',targets:{bench:{perSide:true}},sets:{bench:[{weight:20,reps:12,rpe:8}] }},
  ];
  const session=createActiveWorkout(routine,history,{now:Date.parse('2026-12-04T10:00:00Z'),makeId:()=> 'active-1',findExercise});
  assert.equal(session.startedAt,'2026-12-04T10:00:00.000Z');
  assert.deepEqual(session.sets.bench.map(set=>[set.weight,set.reps,set.completed]),[['45','8',false],['45','8',false]],'recommendation is visible separately; it must not silently overwrite prefills');
  assert.equal(session.recommendations.bench.status,'increase');
  assert.deepEqual(session.sets.row.map(set=>[set.weight,set.reps]),[['30','10'],['30','10']]);
  assert.equal(sessionDurationSeconds(session,Date.parse('2026-12-04T10:32:00Z')),1920);
});

test('set validation, classifications, reorder and added exercises are safe for real logging inputs', () => {
  assert.deepEqual(validateCompletedSet({reps:'8',weight:'40',rpe:'8'},'rpe'),{ok:true});
  assert.deepEqual(validateCompletedSet({reps:'0',weight:'40'},'rpe'),{ok:false,field:'reps'});
  assert.deepEqual(validateCompletedSet({reps:'8',weight:'-1'},'rpe'),{ok:false,field:'weight'});
  assert.deepEqual(validateCompletedSet({reps:'8',weight:'40',rir:'11'},'rir'),{ok:false,field:'rir'});
  assert.deepEqual(validateCompletedSet({reps:'8',weight:'40',rir:'0'},'rir'),{ok:true});
  const session={ids:['bench','row'],targets:{bench:{sets:2}},sets:{bench:[{kind:'warmup'},{kind:'working'},{kind:'drop'}]},recommendations:{}};
  assert.deepEqual(reorderExercise(session,'bench',1).ids,['row','bench']);
  assert.deepEqual(reorderExercise(session,'bench',-1),session);
  const added=addExerciseToSession(session,'squat',{findExercise,rest:120});
  assert.deepEqual(added.ids,['bench','row','squat']);
  assert.equal(added.targets.squat.rest,120);
  assert.equal(addExerciseToSession(added,'squat',{findExercise}),added,'duplicate exercise is ignored');
  assert.deepEqual(session.sets.bench.map(set=>set.kind),['warmup','working','drop']);
  const withHistory=addExerciseToSession(session,'squat',{findExercise,history:[{targets:{squat:{perSide:false}},sets:{squat:[{weight:80,reps:8,rpe:8}]}}]});
  assert.equal(withHistory.sets.squat[0].weight,'80','mid-session additions prefill their own last logged load');
  assert.equal(withHistory.sets.squat[0].reps,'8');
});

test('saved draft survives reload and workout completion computes volume, PRs and prior-session comparison once', () => {
  const routine={id:'push',routineId:'push',names:{en:'Push',vi:'Đẩy'},ids:['bench'],targets:{bench:{sets:2,min:6,max:8,rpe:8,rest:150}}};
  const prior={sessionId:'prior',routineId:'push',date:'2026-11-30',durationSeconds:1800,targets:{bench:{perSide:false}},sets:{bench:[
    {weight:45,reps:8,rpe:8,kind:'working',completed:true},
  ]}};
  const session=createActiveWorkout(routine,[prior],{now:Date.parse('2026-12-04T10:00:00Z'),makeId:()=> 'session-2',findExercise});
  session.sets.bench[0].completed=true;session.sets.bench[0].reps='8';session.sets.bench[0].weight='50';
  session.sets.bench.push({kind:'warmup',reps:'10',weight:'20',completed:true});
  session.sets.bench.push({kind:'drop',reps:'10',weight:'35',completed:true});
  const saved={value:JSON.stringify({active:session,history:[prior],deadline:Date.parse('2026-12-04T10:03:00Z')})};
  const afterReload=JSON.parse(saved.value);
  assert.equal(afterReload.active.sessionId,'session-2');
  assert.equal(afterReload.active.sets.bench[0].completed,true);
  assert.equal(afterReload.deadline,Date.parse('2026-12-04T10:03:00Z'));
  const result=completeWorkoutSession(afterReload.active,afterReload.history,{now:Date.parse('2026-12-04T10:40:00Z'),findExercise});
  assert.equal(result.ok,true);
  assert.equal(result.session.durationSeconds,2400);
  assert.equal(result.stats.workingSets,1);
  assert.equal(result.stats.warmupSets,1);
  assert.equal(result.stats.dropSets,1);
  assert.equal(result.stats.volume,750);
  assert.equal(result.stats.volumeChange,390);
  assert.equal(result.stats.prByExercise.bench.weight,50);
  assert.equal(result.history.length,2);
  assert.deepEqual(result.session.warmupSets.bench.map(set=>set.kind),['warmup']);
  assert.equal(completeWorkoutSession(result.session,result.history,{now:Date.now(),findExercise}).error,'duplicate');
  assert.equal(completeWorkoutSession({...session,sets:{bench:[{kind:'working',reps:'bad',weight:'20',completed:true}]}},[],{findExercise}).error,'invalid');
  assert.equal(completeWorkoutSession({...session,sessionId:'empty',sets:{bench:[{kind:'working',reps:'',weight:'',completed:false}]}},[],{findExercise}).error,'empty');
});

test('quick workout estimates fit requested duration and adapting a routine does not mutate the source', () => {
  const source = structuredClone(pplUlPresets[0]);
  const before = JSON.stringify(source);
  const result = quickWorkout(source, 20, 90);
  assert.ok(result.estimated <= 20);
  const home = adaptRoutine(source, 'home', findExercise);
  assert.equal(JSON.stringify(source), before);
  assert.ok(home.ids.every(id => ['bodyweight'].includes(findExercise(id)?.equipment)));
});

test('onboarding chooses a split that matches weekly availability and explains it', () => {
  assert.equal(recommendSplit({days:2}),'fullBody');
  assert.equal(recommendSplit({days:4}),'upperLower');
  assert.equal(recommendSplit({days:5}),'pplUpperLower');
  assert.equal(recommendSplit({days:6}),'pplTwice');
  assert.equal(recommendationReason('fullBody','beginner'),'reasonFullBodyBeginner');
});

test('onboarding builds editable bilingual routines using only the selected equipment', () => {
  const home=buildStarterRoutines({days:3,duration:30,goal:'fitness',equipment:'bodyweight',preference:'noPreference'},findExercise,()=> 'test');
  assert.equal(home.length,3);
  for(const routine of home) {
    assert.ok(routine.names.en&&routine.names.vi);
    assert.ok(routine.ids.length<=4);
    assert.ok(routine.ids.every(id=>findExercise(id).equipment==='bodyweight'));
    assert.ok(routine.ids.every(id=>routine.targets[id].sets===2));
  }
  const five=buildStarterRoutines({days:5,duration:45,goal:'strength',equipment:'gym'},findExercise,()=> 'test');
  assert.equal(five.length,5);
  assert.deepEqual(five.map(item=>item.day),[1,2,3,5,6]);
  assert.ok(five.flatMap(item=>item.ids).every(id=>ids.has(id)));
});

test('routine import accepts valid FITSPACE data and rejects invalid exercise references', () => {
  const source={format:'fitspace-routine',version:1,routines:[{names:{en:'Upper',vi:'Thân trên'},day:1,ids:['bench','row'],targets:{bench:{sets:3,min:6,max:10},row:{sets:3,min:8,max:12}}}]};
  const imported=readRoutineImport(source,findExercise);
  assert.equal(imported.length,1);
  assert.notEqual(imported[0].id,undefined);
  assert.deepEqual(imported[0].ids,['bench','row']);
  assert.throws(()=>readRoutineImport({...source,routines:[{...source.routines[0],ids:['unknown']}]},findExercise));
  assert.throws(()=>readRoutineImport({...source,format:'other'},findExercise));
});

test('movement canvas draws a paused pose and only schedules frames during playback', t => {
  const oldRaf = globalThis.requestAnimationFrame;
  const oldCancel = globalThis.cancelAnimationFrame;
  const oldObserver = globalThis.MutationObserver;
  let nextFrame = 0;
  const frames = new Map();
  const observers = [];
  globalThis.requestAnimationFrame = callback => { const id = ++nextFrame; frames.set(id, callback); return id; };
  globalThis.cancelAnimationFrame = id => frames.delete(id);
  globalThis.MutationObserver = class {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
    disconnect() { this.disconnected = true; }
  };
  t.after(() => {
    globalThis.requestAnimationFrame = oldRaf;
    globalThis.cancelAnimationFrame = oldCancel;
    globalThis.MutationObserver = oldObserver;
  });
  let draws = 0;
  const context = new Proxy({}, { get(target, key) { return target[key] ??= (() => { draws++; }); } });
  const viewer = { dataset: { play: 'false', speed: '1' } };
  const canvas = { isConnected: true, getContext: () => context, closest: () => viewer };
  const stop = move(canvas, findExercise('bench'));
  assert.equal(frames.size, 0, 'paused viewer does not start a RAF loop');
  assert.ok(draws > 0, 'paused viewer renders a still pose');
  viewer.dataset.play = 'true';
  observers.at(-1).callback();
  assert.equal(frames.size, 1, 'play starts animation frames');
  const [id, callback] = frames.entries().next().value;
  frames.delete(id);
  callback(16);
  assert.equal(frames.size, 1, 'playing animation schedules its next frame');
  viewer.dataset.play = 'false';
  observers.at(-1).callback();
  assert.equal(frames.size, 0, 'pause cancels the animation loop');
  stop();
});

test('PWA cache references the app shell and source is not depending on external exercise models', async () => {
  const [worker, html, manifest] = await Promise.all([
    readFile(new URL('../public/sw.js', import.meta.url), 'utf8'),
    readFile(new URL('../public/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/manifest.json', import.meta.url), 'utf8').then(JSON.parse),
  ]);
  for (const file of ['index.html', 'style.css', 'app.js', 'onboarding.js', 'workout-session.js', 'progress-analytics.js', 'i18n.js', 'exercises.js', 'exercise-library.js', 'movement.js']) assert.ok(worker.includes(`'./${file}'`), `service worker pre-caches ${file}`);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  const cacheDeclaration = worker.match(/const FILES = (\[[^\n]+\]);/)[1];
  const cachedFiles = [...cacheDeclaration.matchAll(/['"](\.\/[^'"]*)['"]/g)].map(match => match[1]);
  for (const file of cachedFiles) {
    const localFile = file === './' ? '../public/index.html' : `../public/${file.slice(2)}`;
    await readFile(new URL(localFile, import.meta.url));
  }
  assert.match(worker, /fitspace-v37/);
  assert.ok(worker.includes("'./adaptive-workout.js'"));
  assert.ok(cachedFiles.includes('./today-dashboard.js'));
  assert.ok(cachedFiles.includes('./onboarding.js'));
  assert.ok(cachedFiles.includes('./workout-session.js'));
});

test('redesign source defines five localized destinations, persistent theme preference, and requested design tokens', async () => {
  const [app, css, dictionary] = await Promise.all([
    readFile(new URL('../public/app.js', import.meta.url), 'utf8'),
    readFile(new URL('../public/style.css', import.meta.url), 'utf8'),
    import('../public/i18n.js'),
  ]);
  assert.match(app, /const routes = \['workouts','exercises','progress','nutrition','profile'\]/);
  assert.match(app, /workouts:'today',exercises:'train'/);
  assert.match(app, /fitspace-theme/);
  for (const token of ['#101214','#1c2024','#d9fa52','#f4f5f6','#9ca3af','#4ade80','#fbbf24','#f87171']) assert.ok(css.toLowerCase().includes(token), `missing design token ${token}`);
  assert.match(css, /data-theme="light"/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /min-width:\s*320px/);
  assert.match(dictionary.en.train, /Train/);
  assert.match(dictionary.vi.train, /Luyện tập/);
  const dark=css.match(/:root\s*\{([^}]+)\}/)[1], light=css.match(/:root\[data-theme="light"\]\s*\{([^}]+)\}/)[1];
  const token=(theme,name)=>theme.match(new RegExp(`--${name}:\\s*(#[a-f\\d]{6})`,'i'))[1];
  for(const theme of [dark,light]) {
    assert.ok(contrastRatio(token(theme,'text'),token(theme,'bg'))>=7,'primary text contrast on page background');
    assert.ok(contrastRatio(token(theme,'muted'),token(theme,'surface'))>=4.5,'secondary text contrast on cards');
    assert.ok(contrastRatio(token(theme,'focus'),token(theme,'bg'))>=4.5,'selected control contrast on page background');
  }
});

test('Today dashboard derives calendar states, missed sessions, weekly comparisons, PRs and recovery from saved data', () => {
  const today=new Date('2026-12-04T12:00:00');
  const routines=[{id:'tue',day:2,name:'Pull A'},{id:'thu',day:4,name:'Legs'},{id:'fri',day:5,name:'Push'},{id:'sun',day:0,name:'Pull B'}];
  const history=[
    {date:'2026-11-24',sets:{bench:[{weight:45,reps:8}]}},
    {date:'2026-12-01',sets:{bench:[{weight:50,reps:8},{weight:50,reps:8}] }},
    {date:'2026-12-04',sets:{squat:[{weight:80,reps:5}] }},
  ];
  const calendar=weekCalendar(routines,history,today);
  assert.deepEqual(calendar.map(day=>day.status),['rest','completed','rest','missed','completed','rest','planned']);
  assert.equal(weekCalendar(routines,[],today,false)[1].status,'planned','a new user with no history is not shown as having missed a session');
  assert.equal(missedScheduledWorkouts(routines,history,today),1);
  assert.equal(nextScheduledWorkout(routines,today,history).weekday,0,'finished today is skipped in favor of the next scheduled day');
  assert.equal(nextScheduledWorkout([{id:'weekly',day:5}],today,[{date:'2026-12-04',sets:{bench:[{weight:50,reps:8}]}}]).date,'2026-12-11','a once-weekly session advances to next week after it is completed');
  const summary=weeklyTrainingSummary(history,today);
  assert.deepEqual(summary.current,{workouts:2,sets:3,volume:1200});
  assert.deepEqual(summary.previous,{workouts:1,sets:1,volume:360});
  const prs=recentPersonalRecords(history,id=>findExercise(id),3);
  assert.deepEqual(prs.map(record=>[record.id,record.weight,record.date]),[
    ['squat',80,'2026-12-04'],['bench',50,'2026-12-01'],['bench',45,'2026-11-24'],
  ]);
  assert.deepEqual(recoveryEntryForToday({'2026-12-04':{energy:'high'}},today),{energy:'high'});
  assert.equal(recoveryEntryForToday({},today),null);
});

test('Worker account routes handle guest, unauthorized snapshot and invalid auth origin safely', async () => {
  const base = 'https://fitspace.test';
  const accountResponse = await worker.fetch(new Request(`${base}/api/account`), {});
  assert.equal(accountResponse.status, 200);
  assert.deepEqual(await accountResponse.json(), { signedIn: false, email: null, scope: null, emailAuth: false });

  const snapshotResponse = await worker.fetch(new Request(`${base}/api/account/snapshot`), {});
  assert.equal(snapshotResponse.status, 401);
  assert.deepEqual(await snapshotResponse.json(), { error: 'sign_in_required' });

  const invalidOrigin = await worker.fetch(new Request(`${base}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.test' }, body: '{}',
  }), { FIREBASE_WEB_API_KEY: 'test-key' });
  assert.equal(invalidOrigin.status, 403);

  const unknown = await worker.fetch(new Request(`${base}/api/unknown`), {});
  assert.equal(unknown.status, 404);
});

test('progress analytics filters real dates and keeps load, reps and timed work in separate units', () => {
  const history=[
    {id:'old',date:'2026-08-01',durationSeconds:3600,sets:{bench:[{kind:'working',completed:true,weight:60,reps:8}]}},
    {id:'current',date:'2026-12-03',durationSeconds:2700,sets:{
      bench:[{kind:'warmup',completed:true,weight:20,reps:8},{kind:'working',completed:true,weight:40,reps:8},{kind:'drop',completed:true,weight:30,reps:10}],
      pushup:[{kind:'working',completed:true,weight:0,reps:12}],
      'band-chest-press':[{kind:'working',completed:true,weight:0,reps:15}],
      plank:[{kind:'working',completed:true,weight:0,reps:45}],
    }},
  ];
  const today=new Date(2026,11,4,12),selected=filterProgressSessions(history,'30',today);
  assert.deepEqual(selected.map(item=>item.id),['current']);
  assert.deepEqual(filterProgressSessions(history,'6m',today).map(item=>item.id),['old','current']);
  assert.equal(filterProgressSessions(history,'all',today).length,2);
  const metrics=trainingMetrics(selected,findExercise,3,today,'30');
  assert.equal(metrics.externalVolume,620,'warm-up load is excluded; working/drop external load is counted');
  assert.equal(metrics.bodyweightReps,12);
  assert.equal(metrics.bandReps,15);
  assert.equal(metrics.timeSeconds,45);
  assert.equal(metrics.workingSets,4);
  assert.equal(metrics.averageDuration,2700);
  assert.equal(metrics.durationCount,1,'duration is based only on saved session duration');
  const balance=muscleSetBalance(selected,findExercise);
  assert.equal(balance.chest.primary,3);
  assert.equal(balance.chest.secondary,0);
  assert.equal(balance.shoulders.secondary,4,'secondary sets are shown separately and weighted to 0.5 effective set');
  assert.equal(balance.shoulders.effective,2);
  const series=exerciseProgressSeries(selected,'bench',findExercise);
  assert.deepEqual([series[0].load,series[0].reps],[40,8]);
  const records=personalRecordEvents(selected,findExercise);
  assert.ok(records.some(item=>item.id==='bench'&&item.type==='load'&&item.value===40));
  assert.ok(records.some(item=>item.id==='plank'&&item.type==='time'&&item.value===45));
  assert.equal(durationSeries([{date:'2026-12-03'}]).length,0,'missing duration is not estimated');
});

test('body metrics validation is optional and preserves nutrition data in the shared local record', () => {
  const values=new Map(),original=globalThis.localStorage;
  globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
  try {
    assert.equal(saveProgressBodyEntry('2026-12-04','72.4',{waist:'81',chest:'',hips:''}),true);
    assert.deepEqual(readProgressBodyData(),{weights:{'2026-12-04':72.4},measurements:{'2026-12-04':{waist:81}}});
    assert.equal(saveProgressBodyEntry('2026-12-04','999',{}),false);
    assert.equal(saveProgressBodyEntry('2026-12-04','',{waist:'0'}),false);
    assert.equal(saveProgressBodyEntry('bad-date','70',{}),false);
    assert.equal(saveProgressBodyEntry('2026-02-30','70',{}),false);
  } finally {globalThis.localStorage=original;}
});
