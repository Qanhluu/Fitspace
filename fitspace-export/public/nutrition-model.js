export const activityFactors={low:1.2,light:1.375,moderate:1.55,high:1.725};
export const macroCalories=({protein,carbs,fat})=>4*(protein+carbs)+9*fat;

export function nutritionTargets({age,height,weight,sex,activity,deficit,protein,carbs,fat}) {
  if(!Number.isInteger(age)||age<18||age>100||height<120||height>230||weight<35||weight>300||
    !Number.isFinite(height)||!Number.isFinite(weight)||!['male','female'].includes(sex)||
    !Object.hasOwn(activityFactors,activity)||!Number.isInteger(deficit)||deficit<0||deficit>20||
    ![protein,carbs,fat].every(value=>Number.isInteger(value)&&value>0)||
    protein+carbs+fat!==100) return null;
  const rmr=10*weight+6.25*height-5*age+(sex==='male'?5:-161);
  const tdee=Math.round(rmr*activityFactors[activity]);
  // Keep automated targets conservative. A low maintenance estimate can still be shown.
  const floor=Math.max(Math.ceil(rmr),sex==='male'?1500:1200);
  const reduction=Math.max(0,Math.min(Math.round(tdee*deficit/100),500,tdee-floor));
  const target=tdee-reduction;
  return {rmr:Math.round(rmr),tdee,target,reduction,macros:{
    protein:Math.round(target*protein/400),carbs:Math.round(target*carbs/400),fat:Math.round(target*fat/900)
  }};
}

export function intakeTotals(meals) {
  return meals.reduce((total,meal)=>{
    total.kcal+=meal.kcal??0;
    for(const key of ['protein','carbs','fat']) total[key]+=meal[key]??0;
    if(meal.kcal===null) total.unlogged++;
    if(['protein','carbs','fat'].some(key=>meal[key]===null)) total.incompleteMacros++;
    return total;
  },{kcal:0,protein:0,carbs:0,fat:0,unlogged:0,incompleteMacros:0});
}

export function mealNutrition({amount,unit='g',servingGrams=100,kcal,protein,carbs,fat}) {
  const quantity=Number(amount), gramEquivalent=unit==='serving'?quantity*Number(servingGrams):quantity;
  if(!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(gramEquivalent)||gramEquivalent<=0) return null;
  const scale=gramEquivalent/100, result={gramEquivalent};
  for(const key of ['kcal','protein','carbs','fat']) {
    const value=Number({kcal,protein,carbs,fat}[key]);
    result[key]=Number.isFinite(value)&&value>=0?Math.round(value*scale*10)/10:null;
  }
  return result;
}

export function weeklyNutrition(meals,date) {
  const end=new Date(`${date}T12:00:00`), series=[];
  for(let offset=6;offset>=0;offset--) {
    const day=new Date(end);day.setDate(end.getDate()-offset);
    const key=[day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
    const items=meals.filter(meal=>meal.date===key),total=intakeTotals(items);
    series.push({date:key,logged:items.length>0,...total});
  }
  return series;
}

export function normalizedNutritionData(value) {
  const data=value&&typeof value==='object'?value:{};
  const meals=Array.isArray(data.meals)?data.meals.map(meal=>{
    // Preserve pre-module diary entries while assigning them a useful default meal slot.
    const legacy={...meal,mealType:meal.mealType??'snacks',unit:meal.unit??'serving',amount:meal.amount??meal.servings??1,
      servingGrams:meal.servingGrams??100,sourceType:meal.sourceType??(meal.verified?'verified':'user'),sourceName:meal.sourceName??null};
    if(!legacy.per100&&meal.perServing) legacy.per100={...meal.perServing};
    if(legacy.kcal===undefined) legacy.kcal=legacy.perServing?.kcal==null?null:legacy.perServing.kcal*(legacy.servings??1);
    for(const key of ['protein','carbs','fat']) if(legacy[key]===undefined) legacy[key]=legacy.perServing?.[key]==null?null:legacy.perServing[key]*(legacy.servings??1);
    return legacy;
  }):[];
  return {...data,profile:data.profile??null,goals:data.goals??{enabled:true},meals,water:data.water&&typeof data.water==='object'?data.water:{},favorites:Array.isArray(data.favorites)?data.favorites:[],customFoods:Array.isArray(data.customFoods)?data.customFoods:[],weights:data.weights??{},measurements:data.measurements??{}};
}
