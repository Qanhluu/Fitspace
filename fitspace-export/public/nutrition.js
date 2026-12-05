import {mountMealAI} from './meal-ai.js';
import {scopedKey} from './storage-scope.js';
import {weightTrend} from './daily-features.js';
import {scheduleAccountSync} from './account.js';
import {activityFactors,macroCalories,nutritionTargets,intakeTotals,mealNutrition,weeklyNutrition,normalizedNutritionData} from './nutrition-model.js';
import {nutritionFoods,searchNutritionFoods} from './nutrition-foods.js';

export const nutritionText={
 en:{
  favorites:'Saved meals & frequent foods',saveFavorite:'Save meal',favoriteSaved:'Saved.',useFavorite:'Log again',removeFavorite:'Remove',removeFavoriteConfirm:'Remove this saved meal?',
  weightTrend:'Body-weight trend (optional)',weighIn:'Weight on selected date (kg)',saveWeight:'Save weight',weightSaved:'Weight saved.',averageWeight:'7-day average',daysLogged:'days logged',notLogged:'Not logged',trendHint:'Only logged weigh-ins contribute. Weight is optional and unrelated to your calorie target unless you recalculate it.',
  nutrition:'Nutrition',nutritionIntro:'A practical food diary with estimates you can review and change.',calculator:'Energy needs & goals',formula:'Mifflin–St Jeor estimates resting energy expenditure: 10 × kg + 6.25 × cm − 5 × age, with +5 for male or −161 for female. Estimated maintenance multiplies this by an activity factor.',activityInfo:'Activity factors: mostly sedentary 1.20; lightly active 1.375; moderately active 1.55; very active 1.725. These are broad assumptions, not measured metabolism.',
  age:'Age (18+)',height:'Height (cm)',bodyWeight:'Weight (kg)',sex:'Equation setting',female:'Female',male:'Male',activity:'Typical total activity',low:'Mostly sedentary · 1.20',light:'Lightly active · 1.375',moderate:'Moderately active · 1.55',high:'Very active · 1.725',deficitRate:'Optional deficit (%)',proteinRatio:'Protein share (%)',carbRatio:'Carbohydrate share (%)',fatRatio:'Fat share (%)',calc:'Estimate needs',invalidTarget:'Enter valid adult measurements and make macro shares total 100%.',assessment:'For adults only. The estimate is not a prescription; real needs vary.',estimate:'Estimated maintenance',target:'Estimated daily goal',plannedDeficit:'Planned reduction',macroTarget:'Starting macro targets',
  daily:'Today',date:'Date',logged:'Calories consumed',remaining:'Left in goal',over:'Above goal',gap:'Difference vs maintenance so far',intakeHint:'This is a running estimate from foods logged today, not your final daily energy balance.',incomplete:'Some entries have missing nutrient values and are excluded from those totals.',calories:'Calories',protein:'Protein',carbs:'Carbohydrate',fat:'Fat',water:'Water',waterTarget:'Optional water target (ml)',waterAdded:'Water added',addWater:'Add water',waterAmount:'Water amount (ml)',
  breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snacks:'Snacks',noMeals:'No foods logged in this meal yet.',foods:'Find a food',foodSearch:'Search Vietnamese or English foods',catalogue:'Offline food catalogue',noFood:'No matching foods. Add your own food below.',verified:'Reference data',estimateBadge:'Estimate',userEntry:'Your entry',source:'Source',portion:'Portion amount',unit:'Unit',grams:'g',millilitres:'ml',serving:'household serving',servingGrams:'Serving weight (g/ml)',servingName:'Serving example',chooseFood:'Use food',mealName:'Food name',mealType:'Meal',manual:'Food nutrients per 100 g/ml',kcal100:'Calories',protein100:'Protein (g)',carbs100:'Carbohydrate (g)',fat100:'Fat (g)',saveAsFood:'Also save to My Foods',customFoods:'My Foods',deleteFood:'Delete food',deleteFoodConfirm:'Delete this custom food? Logged entries will remain unchanged.',
  addFood:'Add to diary',updateFood:'Update entry',saveFood:'Save food',cancel:'Cancel',edit:'Edit',delete:'Delete',deleteConfirm:'Delete this diary entry?',loggedPortion:'portion',per100:'Nutrition values are per 100 g/ml; household portions are converted using the serving weight. These estimates can differ from your actual recipe.',
  noCalcs:'You can use the diary without calculating a target.',goals:'Daily goal controls',enableGoals:'Use a nutrition goal',disableGoals:'Disable goals',customCalories:'Daily calorie goal (kcal)',customProtein:'Protein goal (g)',customCarbs:'Carbohydrate goal (g)',customFat:'Fat goal (g)',saveGoals:'Save goals',goalSaved:'Goals saved.',goalOff:'Goals are off. Logged intake remains available.',
  week:'7-day nutrition trend',weekNote:'Daily totals from recorded foods only. Blank days mean no diary entry; no food data is inferred.',average:'7-day logged average',frequent:'Frequently logged',
  professional:'Calorie and macro values are estimates, not medical advice. Ask a registered dietitian or clinician for guidance during pregnancy or breastfeeding, for anyone under 18, with a history of disordered eating, or when managing a medical condition or prescribed diet.',
  diary:'Food diary',photo:'Meal photo',photoHelp:'Photos stay on this device and are not used to estimate nutrition.',existingPhoto:'Current photo stays unless replaced.',mealPhoto:'Meal photo',saveFileError:'Could not read this photo. Use JPEG, PNG or WebP.',storageError:'Could not save locally. Check device storage.',mealError:'Enter a food name and valid portion amount.',noWeight:'No logged weight data.',
 },
 vi:{
  favorites:'Món đã lưu và món thường dùng',saveFavorite:'Lưu món',favoriteSaved:'Đã lưu.',useFavorite:'Ghi lại',removeFavorite:'Xóa',removeFavoriteConfirm:'Xóa món này khỏi danh sách đã lưu?',
  weightTrend:'Xu hướng cân nặng (tùy chọn)',weighIn:'Cân nặng ngày đã chọn (kg)',saveWeight:'Lưu cân nặng',weightSaved:'Đã lưu cân nặng.',averageWeight:'Trung bình 7 ngày',daysLogged:'ngày đã ghi',notLogged:'Chưa ghi',trendHint:'Chỉ tính những lần cân đã ghi. Cân nặng là tùy chọn và không ảnh hưởng mục tiêu calo trừ khi bạn tính lại.',
  nutrition:'Dinh dưỡng',nutritionIntro:'Nhật ký ăn uống thực tế, cho phép xem lại và chỉnh các số ước tính.',calculator:'Nhu cầu năng lượng và mục tiêu',formula:'Mifflin–St Jeor ước tính năng lượng tiêu hao khi nghỉ: 10 × kg + 6,25 × cm − 5 × tuổi, cộng 5 với nam hoặc trừ 161 với nữ. Mức duy trì ước tính bằng cách nhân kết quả với hệ số vận động.',activityInfo:'Hệ số vận động: chủ yếu ngồi 1,20; vận động nhẹ 1,375; vận động vừa 1,55; vận động nhiều 1,725. Đây là giả định khái quát, không phải phép đo chuyển hóa.',
  age:'Tuổi (từ 18)',height:'Chiều cao (cm)',bodyWeight:'Cân nặng (kg)',sex:'Thiết lập công thức',female:'Nữ',male:'Nam',activity:'Mức vận động tổng thể',low:'Chủ yếu ngồi · 1,20',light:'Vận động nhẹ · 1,375',moderate:'Vận động vừa · 1,55',high:'Vận động nhiều · 1,725',deficitRate:'Mức giảm tùy chọn (%)',proteinRatio:'Tỷ lệ đạm (%)',carbRatio:'Tỷ lệ tinh bột (%)',fatRatio:'Tỷ lệ chất béo (%)',calc:'Ước tính nhu cầu',invalidTarget:'Nhập số đo hợp lệ cho người trưởng thành và đảm bảo tỷ lệ macro tổng bằng 100%.',assessment:'Chỉ dành cho người trưởng thành. Đây là ước tính, không phải chỉ định; nhu cầu thực tế khác nhau.',estimate:'Mức duy trì ước tính',target:'Mục tiêu ước tính mỗi ngày',plannedDeficit:'Mức giảm dự kiến',macroTarget:'Macro khởi điểm',
  daily:'Hôm nay',date:'Ngày',logged:'Calo đã nạp',remaining:'Còn theo mục tiêu',over:'Vượt mục tiêu',gap:'Chênh so với duy trì tính đến lúc này',intakeHint:'Đây là ước tính tạm thời từ món đã ghi hôm nay, không phải cân bằng năng lượng cuối ngày.',incomplete:'Một số món thiếu thông tin dinh dưỡng nên không được tính vào chỉ số tương ứng.',calories:'Calo',protein:'Đạm',carbs:'Tinh bột',fat:'Chất béo',water:'Nước',waterTarget:'Mục tiêu nước tùy chọn (ml)',waterAdded:'Lượng nước đã uống',addWater:'Thêm nước',waterAmount:'Lượng nước (ml)',
  breakfast:'Bữa sáng',lunch:'Bữa trưa',dinner:'Bữa tối',snacks:'Bữa phụ',noMeals:'Chưa ghi món nào trong bữa này.',foods:'Tìm thực phẩm',foodSearch:'Tìm món tiếng Việt hoặc tiếng Anh',catalogue:'Danh mục thực phẩm dùng offline',noFood:'Không tìm thấy. Bạn có thể tự nhập món bên dưới.',verified:'Dữ liệu tham khảo',estimateBadge:'Ước tính',userEntry:'Bạn tự nhập',source:'Nguồn',portion:'Khẩu phần',unit:'Đơn vị',grams:'g',millilitres:'ml',serving:'khẩu phần gia dụng',servingGrams:'Khối lượng mỗi khẩu phần (g/ml)',servingName:'Ví dụ khẩu phần',chooseFood:'Chọn món',mealName:'Tên món',mealType:'Bữa ăn',manual:'Dinh dưỡng mỗi 100 g/ml',kcal100:'Calo',protein100:'Đạm (g)',carbs100:'Tinh bột (g)',fat100:'Chất béo (g)',saveAsFood:'Lưu thêm vào Thực phẩm của tôi',customFoods:'Thực phẩm của tôi',deleteFood:'Xóa thực phẩm',deleteFoodConfirm:'Xóa thực phẩm tự nhập này? Các nhật ký đã ghi vẫn được giữ nguyên.',
  addFood:'Thêm vào nhật ký',updateFood:'Cập nhật món',saveFood:'Lưu thực phẩm',cancel:'Hủy',edit:'Sửa',delete:'Xóa',deleteConfirm:'Xóa món này khỏi nhật ký?',loggedPortion:'khẩu phần',per100:'Giá trị tính trên 100 g/ml; khẩu phần gia dụng được quy đổi theo khối lượng đã nhập. Số liệu ước tính có thể khác công thức thực tế.',
  noCalcs:'Bạn vẫn có thể ghi nhật ký mà không cần tính mục tiêu.',goals:'Điều chỉnh mục tiêu hằng ngày',enableGoals:'Bật mục tiêu dinh dưỡng',disableGoals:'Tắt mục tiêu',customCalories:'Mục tiêu calo (kcal/ngày)',customProtein:'Mục tiêu đạm (g)',customCarbs:'Mục tiêu tinh bột (g)',customFat:'Mục tiêu chất béo (g)',saveGoals:'Lưu mục tiêu',goalSaved:'Đã lưu mục tiêu.',goalOff:'Đã tắt mục tiêu. Nhật ký vẫn hoạt động.',
  week:'Xu hướng dinh dưỡng 7 ngày',weekNote:'Chỉ tính các món đã ghi. Ngày trống là chưa có nhật ký; ứng dụng không tự suy đoán thực phẩm.',average:'Trung bình đã ghi 7 ngày',frequent:'Món thường ghi',
  professional:'Calo và macro chỉ là ước tính, không phải tư vấn y tế. Hãy hỏi chuyên gia dinh dưỡng hoặc nhân viên y tế nếu đang mang thai/cho con bú, dưới 18 tuổi, từng gặp vấn đề ăn uống mất kiểm soát, đang điều trị bệnh hoặc phải theo chế độ ăn được chỉ định.',
  diary:'Nhật ký món ăn',photo:'Ảnh bữa ăn',photoHelp:'Ảnh chỉ lưu trên thiết bị này và không được dùng để ước tính dinh dưỡng.',existingPhoto:'Giữ ảnh hiện tại nếu không chọn ảnh mới.',mealPhoto:'Ảnh bữa ăn',saveFileError:'Không đọc được ảnh. Hãy dùng JPEG, PNG hoặc WebP.',storageError:'Không lưu được trên thiết bị. Hãy kiểm tra dung lượng.',mealError:'Nhập tên món và khẩu phần hợp lệ.',noWeight:'Chưa có dữ liệu cân nặng.',
 }
};

const storageKey=scopedKey('fitspace-nutrition-v1');
const macros=['protein','carbs','fat'];
const localDay=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
let date=localDay(),editId=null,favoriteId=null,selectedFood=null,customEditId=null,query='';
const empty=()=>normalizedNutritionData({profile:null,meals:[],water:{},favorites:[],customFoods:[],goals:{enabled:false}});
function read(){try{return normalizedNutritionData(JSON.parse(localStorage.getItem(storageKey))??empty());}catch{return empty();}}
function save(data){localStorage.setItem(storageKey,JSON.stringify(normalizedNutritionData(data)));scheduleAccountSync();}
export function readProgressBodyData(){const stored=read();return{weights:stored.weights??{},measurements:stored.measurements??{}};}
export function saveProgressBodyEntry(date,weight,measurements={}){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date)))return false;
 const [year,month,day]=date.split('-').map(Number),validDate=new Date(Date.UTC(year,month-1,day));
 if(validDate.getUTCFullYear()!==year||validDate.getUTCMonth()!==month-1||validDate.getUTCDate()!==day)return false;
 const hasWeight=weight!==''&&weight!==null&&weight!==undefined,parsed=hasWeight?Number(weight):null;
 if(hasWeight&&(!Number.isFinite(parsed)||parsed<20||parsed>500))return false;
 const allowed=['waist','chest','hips','arm','thigh'],clean={};
 for(const field of allowed){const raw=measurements[field];if(raw===''||raw==null)continue;const value=Number(raw);if(!Number.isFinite(value)||value<1||value>300)return false;clean[field]=value;}
 if(!hasWeight&&!Object.keys(clean).length)return false;
 const stored=read();if(hasWeight)stored.weights={...stored.weights,[date]:parsed};if(Object.keys(clean).length)stored.measurements={...stored.measurements,[date]:clean};save(stored);return true;
}
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const unitName=(t,unit)=>unit==='g'?t.grams:unit==='ml'?t.millilitres:t.serving;
function mealPhotoStore(mode,run) {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(scopedKey('fitspace-meal-photos'),1);
    request.onupgradeneeded=()=>request.result.createObjectStore('photos');
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      try {
        const tx=db.transaction('photos',mode),operation=run(tx.objectStore('photos'));
        tx.oncomplete=()=>{db.close();resolve(operation.result);};
        tx.onabort=()=>{db.close();reject(tx.error);};
      }catch(error){db.close();reject(error);}
    };
  });
}
function shrink(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),image=new Image();image.onerror=()=>{URL.revokeObjectURL(url);reject(Error());};image.onload=()=>{URL.revokeObjectURL(url);const scale=Math.min(1,900/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>blob?resolve(blob):reject(Error()),'image/jpeg',.82);};image.src=url;});}
function bar(value,target){const pct=target>0?Math.max(0,Math.min(100,value/target*100)):0;return `<div class="nutrition-progress" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;}

export function mealPortionFields(t,lang,editing,draft,food) {
  return `<div class="nutrition-grid">
     <label>${t.mealName}<input name="meal" maxlength="120" value="${esc(editing?.name??food?.[lang]??draft?.name??'')}" required></label><label>${t.mealType}<select name="mealType">${['breakfast','lunch','dinner','snacks'].map(k=>`<option value="${k}" ${(editing?.mealType??'breakfast')===k?'selected':''}>${t[k]}</option>`).join('')}</select></label>
     <label>${t.portion}<input name="amount" type="number" min=".1" max="5000" step=".1" value="${esc(draft?.amount??food?.serving??draft?.servings??150)}" required></label><label>${t.unit}<select name="unit">${['g','ml','serving'].map(k=>`<option value="${k}" ${(draft?.unit??food?.unit??'g')===k?'selected':''}>${unitName(t,k)}</option>`).join('')}</select></label>
     <label>${t.servingGrams}<input name="servingGrams" type="number" min="1" max="5000" step="1" value="${esc(draft?.servingGrams??food?.serving??150)}"></label>
    </div>`;
}
export function mountNutrition(root,lang){
 const t=nutritionText[lang]??nutritionText.en,fmt=value=>new Intl.NumberFormat(lang,{maximumFractionDigits:1}).format(value);
 function render(message=''){
  if(!root.isConnected||location.hash!=='#nutrition')return;
  const data=read(),{profile,meals,favorites,customFoods,weights,water,goals}=data,p=profile??{age:'',height:'',weight:'',sex:'female',activity:'low',deficit:0,protein:25,carbs:45,fat:30};
  const day=meals.filter(m=>m.date===date),total=intakeTotals(day),calc=profile?nutritionTargets(profile):null;
  const activeGoal=goals.enabled!==false&&(goals.calories>0||calc);
  const goal={calories:goals.calories||calc?.target||0,protein:goals.protein||calc?.macros.protein||0,carbs:goals.carbs||calc?.macros.carbs||0,fat:goals.fat||calc?.macros.fat||0};
  const byType=Object.fromEntries(['breakfast','lunch','dinner','snacks'].map(type=>[type,day.filter(m=>m.mealType===type)]));
  const customFoodsAll=[...nutritionFoods.filter(f=>f.id!=='custom-search'),...customFoods];
  const matching=searchNutritionFoods(query,customFoodsAll).slice(0,8),week=weeklyNutrition(meals,date),loggedDays=week.filter(x=>x.logged),avgCal=loggedDays.length?loggedDays.reduce((s,x)=>s+x.kcal,0)/loggedDays.length:null;
  const freq=Object.values(meals.reduce((acc,m)=>{const key=m.foodId||m.name||'';if(key){acc[key]??={...m,count:0};acc[key].count++;}return acc;},{})).sort((a,b)=>b.count-a.count).slice(0,4);
  const editing=day.find(m=>m.id===editId),draft=editing??favorites.find(x=>x.id===favoriteId),food=selectedFood??(draft?.foodId?customFoodsAll.find(f=>f.id===draft.foodId):null);
  const result=calc;
  const existingAI=root.querySelector('[data-meal-ai]');
  root.innerHTML=`<header class="page-heading"><h1>${t.nutrition}</h1><p>${t.nutritionIntro}</p></header>
   <section class="set-card"><h2>${t.daily} · ${esc(date)}</h2><label class="nutrition-date">${t.date}<input id="nutrition-date" type="date" value="${esc(date)}"></label>
    <div class="nutrition-metrics"><div><span>${t.logged}</span><strong>${fmt(total.kcal)} kcal</strong>${activeGoal?bar(total.kcal,goal.calories):''}</div>${activeGoal?`<div><span>${total.kcal<=goal.calories?t.remaining:t.over}</span><strong>${fmt(Math.abs(goal.calories-total.kcal))} kcal</strong>${bar(total.kcal,goal.calories)}</div>`:''}</div>
    <div class="nutrition-macros">${macros.map(k=>`<div><span>${t[k]} · ${fmt(total[k])}${activeGoal?' / '+fmt(goal[k])+' g':' g'}</span>${activeGoal?bar(total[k],goal[k]):''}</div>`).join('')}</div>
    ${activeGoal&&result?`<p>${t.gap}: ${fmt(result.tdee-total.kcal)} kcal · ${t.intakeHint}</p>`:''}${total.unlogged||total.incompleteMacros?`<p>${t.incomplete}</p>`:''}
    <div class="water-card"><h3>${t.water}</h3><strong>${fmt(water[date]??0)} ml</strong>${goals.waterMl?` / ${fmt(goals.waterMl)} ml`:''}<div class="session-actions"><form id="nutrition-water"><label class="visually-hidden">${t.waterAmount}<input type="number" name="water" min="1" max="5000" step="1" placeholder="250" required></label><button type="submit">${t.addWater}</button></form>${[150,250,500].map(n=>`<button type="button" data-nutrition="water" data-ml="${n}">+${n} ml</button>`).join('')}</div></div>
   </section>
   <details class="set-card" ${!profile?'':''}><summary><h2>${t.calculator}</h2></summary><button type="button" class="outline help-info" data-help-topic="tdee">TDEE / Macro</button><p>${t.formula}</p><p>${t.activityInfo}</p><p>${t.assessment}</p>
    <form id="nutrition-profile" class="nutrition-form"><div class="nutrition-grid">
     <label>${t.age}<input name="age" type="number" min="18" max="100" value="${esc(p.age)}" required></label><label>${t.height}<input name="height" type="number" min="120" max="230" step=".1" value="${esc(p.height)}" required></label><label>${t.bodyWeight}<input name="bodyWeight" type="number" min="35" max="300" step=".1" value="${esc(p.weight)}" required></label>
     <label>${t.sex}<select name="sex">${['female','male'].map(k=>`<option value="${k}" ${p.sex===k?'selected':''}>${t[k]}</option>`).join('')}</select></label><label>${t.activity}<select name="activity">${Object.keys(activityFactors).map(k=>`<option value="${k}" ${p.activity===k?'selected':''}>${t[k]}</option>`).join('')}</select></label>
     <label>${t.deficitRate}<input name="deficitRate" type="number" min="0" max="20" step="1" value="${esc(p.deficit)}"></label><label>${t.proteinRatio}<input name="proteinRatio" type="number" min="1" max="98" value="${esc(p.protein)}"></label><label>${t.carbRatio}<input name="carbRatio" type="number" min="1" max="98" value="${esc(p.carbs)}"></label><label>${t.fatRatio}<input name="fatRatio" type="number" min="1" max="98" value="${esc(p.fat)}"></label>
    </div><button class="accent" type="submit">${t.calc}</button></form>${calc?`<div class="nutrition-metrics">${[['estimate',calc.tdee],['target',calc.target],['plannedDeficit',calc.reduction]].map(([k,v])=>`<div><span>${t[k]}</span><strong>${fmt(v)} kcal</strong></div>`).join('')}</div><p>${t.macroTarget}: ${macros.map(k=>`${t[k]} ${fmt(calc.macros[k])} g`).join(' · ')}</p>`:`<p>${t.noCalcs}</p>`}</details>
   <details class="set-card"><summary><h2>${t.goals}</h2></summary><p>${goals.enabled===false?t.goalOff:''}</p><form id="nutrition-goals" class="nutrition-form"><div class="nutrition-grid"><label class="check"><input type="checkbox" name="enabled" ${goals.enabled!==false?'checked':''}>${t.enableGoals}</label><label>${t.customCalories}<input name="calories" type="number" min="0" max="10000" value="${esc(goals.calories??'')}"></label><label>${t.customProtein}<input name="protein" type="number" min="0" max="1000" value="${esc(goals.protein??'')}"></label><label>${t.customCarbs}<input name="carbs" type="number" min="0" max="1500" value="${esc(goals.carbs??'')}"></label><label>${t.customFat}<input name="fat" type="number" min="0" max="500" value="${esc(goals.fat??'')}"></label><label>${t.waterTarget}<input name="waterMl" type="number" min="0" max="10000" value="${esc(goals.waterMl??'')}"></label></div><button class="accent" type="submit">${t.saveGoals}</button></form></details>
   <section class="set-card" data-meal-ai></section><section class="set-card"><h2>${t.diary}</h2><button type="button" class="outline help-info" data-help-topic="nutrition">${lang==='vi'?'Cách ghi món':'Logging help'}</button><h3>${t.foods}</h3><label>${t.foodSearch}<input id="food-search" type="search" value="${esc(query)}" placeholder="${esc(t.foodSearch)}"></label><ul class="meal-list food-results">${matching.map(item=>`<li><div><strong>${esc(item[lang]??item.en)}</strong><p>${item.kcal===null?'':`${fmt(item.kcal)} kcal · ${fmt(item.protein)}g ${t.protein}`} · <span class="source-badge ${item.verified?'verified':''}">${item.verified?t.verified:t.estimateBadge}</span>${item.source?` · ${item.url?`<a href="${esc(item.url)}" target="_blank" rel="noreferrer">${esc(item.source)}</a>`:esc(item.source)}`:''}</p></div><button type="button" data-nutrition="selectFood" data-id="${esc(item.id)}">${t.chooseFood}</button></li>`).join('')||`<li>${t.noFood}</li>`}</ul>
    <form id="nutrition-meal" class="nutrition-form">${mealPortionFields(t,lang,editing,draft,food)}<h4>${t.manual}</h4><div class="nutrition-grid"><label>${t.kcal100}<input name="kcal100" type="number" min="0" max="1000" step=".1" value="${esc(draft?.per100?.kcal??food?.kcal??draft?.perServing?.kcal??'')}"></label>${macros.map(k=>`<label>${t[k+'100']}<input name="${k}100" type="number" min="0" max="100" step=".1" value="${esc(draft?.per100?.[k]??food?.[k]??draft?.perServing?.[k]??'')}"></label>`).join('')}</div>
    <label class="check"><input name="saveAsFood" type="checkbox" ${customEditId?'checked':''}>${t.saveAsFood}</label><label>${t.photo}<input name="photo" type="file" accept="image/*" capture="environment"></label><p>${food?`${food.verified?t.verified:t.estimateBadge}: ${esc(food.source??'')}`:t.per100}</p>
    <div class="session-actions"><button class="accent" type="submit">${customEditId?t.saveFood:editing?t.updateFood:t.addFood}</button>${editing||favoriteId||customEditId?`<button type="button" data-nutrition="cancel">${t.cancel}</button>`:''}</div></form><p id="nutrition-message" role="status">${esc(message)}</p>
    ${freq.length?`<h3>${t.frequent}</h3><div class="session-actions">${freq.map(m=>`<button type="button" data-nutrition="repeat" data-id="${esc(m.id)}">${esc(m.name)} · ${m.count}×</button>`).join('')}</div>`:''}
    ${favorites.length?`<h3>${t.favorites}</h3><ul class="meal-list">${favorites.map(item=>`<li><strong>${esc(item.name)}</strong><div class="meal-actions"><button type="button" data-nutrition="favoriteUse" data-id="${esc(item.id)}">${t.useFavorite}</button><button type="button" data-nutrition="favoriteRemove" data-id="${esc(item.id)}">${t.removeFavorite}</button></div></li>`).join('')}</ul>`:''}
    ${customFoods.length?`<h3>${t.customFoods}</h3><ul class="meal-list">${customFoods.map(item=>`<li><strong>${esc(item[lang]??item.en)}</strong><div class="meal-actions"><button type="button" data-nutrition="editFood" data-id="${esc(item.id)}">${t.edit}</button><button type="button" data-nutrition="deleteFood" data-id="${esc(item.id)}">${t.deleteFood}</button></div></li>`).join('')}</ul>`:''}
    ${['breakfast','lunch','dinner','snacks'].map(type=>`<section class="nutrition-meal-group"><h3>${t[type]}</h3><ul class="meal-list">${byType[type].length?byType[type].map(m=>`<li><div>${m.photo?`<img class="meal-photo" data-photo="${esc(m.photo)}" alt="${t.mealPhoto}" hidden>`:''}<strong>${esc(m.name)}</strong><p>${m.kcal===null?t.estimateBadge:fmt(m.kcal)+' kcal'} · ${fmt(m.amount??m.servings??1)} ${unitName(t,m.unit??'serving')} · ${m.sourceType==='verified'?t.verified:m.sourceType==='estimate'?t.estimateBadge:t.userEntry}</p></div><div class="meal-actions"><button type="button" data-nutrition="edit" data-id="${esc(m.id)}">${t.edit}</button><button type="button" data-nutrition="favoriteSave" data-id="${esc(m.id)}">${t.saveFavorite}</button><button type="button" data-nutrition="delete" data-id="${esc(m.id)}">${t.delete}</button></div></li>`).join(''):`<li>${t.noMeals}</li>`}</ul></section>`).join('')}
   </section>
   <section class="set-card"><h2>${t.week}</h2><p>${t.weekNote}</p><p><strong>${t.average}:</strong> ${avgCal===null?'—':`${fmt(avgCal)} kcal · ${loggedDays.length}/7 ${t.daysLogged}`}</p><div class="nutrition-week">${week.map(d=>`<div><strong>${new Intl.DateTimeFormat(lang,{weekday:'short'}).format(new Date(d.date+'T12:00:00'))}</strong><span>${d.logged?`${fmt(d.kcal)} kcal`:'—'}</span>${d.logged?bar(d.kcal,goal.calories):''}<small>${d.logged?`${fmt(d.protein)} g ${t.protein}`:t.notLogged}</small></div>`).join('')}</div></section>
   <details class="set-card"><summary><h2>${t.weightTrend}</h2></summary><p>${t.trendHint}</p><form id="nutrition-weight" class="nutrition-form"><label>${t.weighIn}<input name="weighIn" type="number" min="20" max="500" step=".1" value="${esc(weights[date]??'')}"></label><button type="submit">${t.saveWeight}</button></form><div class="nutrition-week">${week.map(d=>`<div><strong>${new Intl.DateTimeFormat(lang,{weekday:'short'}).format(new Date(d.date+'T12:00:00'))}</strong><span>${weights[d.date]?`${fmt(weights[d.date])} kg`:'—'}</span></div>`).join('')}</div></details>
   <aside class="set-card nutrition-guidance"><p>${t.professional}</p></aside>`;
  const logDate=date;
  const aiPanel=root.querySelector('[data-meal-ai]');
  if(existingAI?.dataset.date===date && existingAI.dataset.lang===lang && !message) aiPanel.replaceWith(existingAI);
  else {
  aiPanel.dataset.date=date;aiPanel.dataset.lang=lang;
  mountMealAI(aiPanel,lang,(items,mealType,notice)=>{
    const current=read();
    const entries=items.map(({name,grams,low,high,protein,carbs,fat})=>{
      const kcal=Math.round((low+high)/2);
      return {id:crypto.randomUUID(),date:logDate,mealType,name,amount:grams,unit:'g',
        kcal,protein,carbs,fat,kcalRange:[low,high],sourceType:'estimate',sourceName:'AI',
        per100:{kcal:kcal*100/grams,protein:protein*100/grams,carbs:carbs*100/grams,fat:fat*100/grams}};
    });
    save({...current,meals:[...current.meals,...entries]});
    render(notice);
  });
  }
  root.querySelectorAll('[data-photo]').forEach(async image=>{try{const blob=await mealPhotoStore('readonly',s=>s.get(image.dataset.photo));if(!blob||!image.isConnected)return;const url=URL.createObjectURL(blob);image.onload=image.onerror=()=>URL.revokeObjectURL(url);image.src=url;image.hidden=false;}catch{}});
 }
 const message=key=>{const node=root.querySelector('#nutrition-message');if(node)node.textContent=t[key];};
 root.oninput=event=>{if(event.target.id==='food-search'){query=event.target.value;const field=event.target,caret=field.selectionStart;render();const next=root.querySelector('#food-search');next.focus();next.setSelectionRange(caret,caret);}};
 root.onchange=event=>{if(event.target.id==='nutrition-date'&&event.target.value){date=event.target.value;editId=null;favoriteId=null;selectedFood=null;render();}};
 root.onclick=event=>{
  const control=event.target.closest('[data-nutrition]');if(!control)return;const action=control.dataset.nutrition,id=control.dataset.id;
  if(action==='selectFood'){const all=[...nutritionFoods.filter(f=>f.id!=='custom-search'),...read().customFoods];selectedFood=all.find(f=>f.id===id)??null;favoriteId=null;editId=null;render();root.querySelector('[name=meal]').focus();}
  if(action==='edit'){editId=id;selectedFood=null;favoriteId=null;customEditId=null;render();root.querySelector('[name=meal]').focus();}
  if(action==='editFood'){selectedFood=read().customFoods.find(item=>item.id===id)??null;customEditId=id;editId=null;favoriteId=null;render();root.querySelector('[name=meal]').focus();}
  if(action==='cancel'){editId=null;favoriteId=null;selectedFood=null;customEditId=null;render();}
  if(action==='water'){const data=read();data.water[date]=(data.water[date]??0)+Number(control.dataset.ml);try{save(data);render();}catch{message('storageError');}}
  if(action==='delete'&&confirm(t.deleteConfirm)){const data=read(),meal=data.meals.find(m=>m.id===id);save({...data,meals:data.meals.filter(m=>m.id!==id)});if(meal?.photo)mealPhotoStore('readwrite',s=>s.delete(meal.photo)).catch(()=>{});render();}
  if(action==='favoriteSave'){const data=read(),meal=data.meals.find(m=>m.id===id);if(meal&&!data.favorites.some(f=>f.name===meal.name&&f.foodId===meal.foodId)){save({...data,favorites:[...data.favorites,{...meal,id:crypto.randomUUID(),date:undefined,photo:null}]});render('favoriteSaved');}}
  if(action==='favoriteUse'){favoriteId=id;editId=null;selectedFood=null;render();root.querySelector('[name=meal]').focus();}
  if(action==='favoriteRemove'&&confirm(t.removeFavoriteConfirm)){const data=read();save({...data,favorites:data.favorites.filter(f=>f.id!==id)});render();}
  if(action==='deleteFood'&&confirm(t.deleteFoodConfirm)){const data=read();save({...data,customFoods:data.customFoods.filter(f=>f.id!==id)});if(customEditId===id){customEditId=null;selectedFood=null;}render();}
  if(action==='repeat'){const meal=read().meals.find(m=>m.id===id);if(meal){selectedFood=meal.foodId?[...nutritionFoods,...read().customFoods].find(f=>f.id===meal.foodId)??null:null;favoriteId=null;editId=null;query=meal.name;render();root.querySelector('[name=meal]').value=meal.name;root.querySelector('[name=amount]').value=meal.amount??meal.servings??1;}}
 };
 root.onsubmit=async event=>{
  const form=event.target;if(!['nutrition-profile','nutrition-meal','nutrition-weight','nutrition-goals','nutrition-water'].includes(form.id))return;event.preventDefault();const fields=new FormData(form);
  if(form.id==='nutrition-water'){const amount=Number(fields.get('water'));if(!Number.isFinite(amount)||amount<=0||amount>5000)return;const data=read();data.water[date]=(data.water[date]??0)+amount;save(data);render();return;}
  if(form.id==='nutrition-weight'){const raw=fields.get('weighIn');if(!raw)return;const value=Number(raw);if(!Number.isFinite(value)||value<20||value>500)return;const data=read();save({...data,weights:{...data.weights,[date]:value}});render('weightSaved');return;}
  if(form.id==='nutrition-profile'){const profile={age:Number(fields.get('age')),height:Number(fields.get('height')),weight:Number(fields.get('bodyWeight')),sex:fields.get('sex'),activity:fields.get('activity'),deficit:Number(fields.get('deficitRate')),protein:Number(fields.get('proteinRatio')),carbs:Number(fields.get('carbRatio')),fat:Number(fields.get('fatRatio'))};if(!nutritionTargets(profile)){message('invalidTarget');return;}save({...read(),profile,goals:{...read().goals,enabled:true,calories:0,protein:0,carbs:0,fat:0}});render();return;}
  if(form.id==='nutrition-goals'){const values={enabled:fields.has('enabled'),calories:Number(fields.get('calories')||0),protein:Number(fields.get('protein')||0),carbs:Number(fields.get('carbs')||0),fat:Number(fields.get('fat')||0),waterMl:Number(fields.get('waterMl')||0)};if(Object.values(values).some(v=>typeof v==='number'&&(!Number.isFinite(v)||v<0)))return;save({...read(),goals:values});render(values.enabled?'goalSaved':'goalOff');return;}
  const old=read().meals.find(m=>m.id===editId),name=String(fields.get('meal')??'').trim(),amount=Number(fields.get('amount')),unit=String(fields.get('unit')),servingGrams=Number(fields.get('servingGrams')||100),type=String(fields.get('mealType'));
  if(!name||!Number.isFinite(amount)||amount<=0||amount>5000||!['g','ml','serving'].includes(unit)||!['breakfast','lunch','dinner','snacks'].includes(type)){message('mealError');return;}
  const per100={kcal:fields.get('kcal100')===''?null:Number(fields.get('kcal100')),protein:fields.get('protein100')===''?null:Number(fields.get('protein100')),carbs:fields.get('carbs100')===''?null:Number(fields.get('carbs100')),fat:fields.get('fat100')===''?null:Number(fields.get('fat100'))};
  if(Object.values(per100).some(v=>v!==null&&(!Number.isFinite(v)||v<0)))return;
  const computed=mealNutrition({amount,unit,servingGrams,...per100});if(!computed){message('mealError');return;}
  if(customEditId){const data=read(),updated={...selectedFood,...per100,unit,serving:unit==='serving'?servingGrams:amount,verified:false,source:'User-entered estimate'};save({...data,customFoods:data.customFoods.map(item=>item.id===customEditId?updated:item)});customEditId=null;selectedFood=null;render();return;}
  const catalogFood=selectedFood??[...nutritionFoods,...read().customFoods].find(f=>f.id===old?.foodId),file=fields.get('photo'),meal={id:old?.id??crypto.randomUUID(),date,name,mealType:type,amount,unit,servingGrams,per100,kcal:per100.kcal===null?null:computed.kcal,protein:per100.protein===null?null:computed.protein,carbs:per100.carbs===null?null:computed.carbs,fat:per100.fat===null?null:computed.fat,sourceType:catalogFood?(catalogFood.verified?'verified':'estimate'):(old?.sourceType??'user'),sourceName:catalogFood?.source??old?.sourceName??'User-entered estimate',foodId:catalogFood?.id??old?.foodId??null,photo:old?.photo??null};
  const button=form.querySelector('button[type=submit]');button.disabled=true;let photoId;
  try{if(file?.size){if(file.size>25*1024*1024)throw Error('file');const blob=await shrink(file);photoId=crypto.randomUUID();await mealPhotoStore('readwrite',s=>s.put(blob,photoId));meal.photo=photoId;}const data=read();save({...data,meals:data.meals.some(m=>m.id===meal.id)?data.meals.map(m=>m.id===meal.id?meal:m):[...data.meals,meal]});if(fields.has('saveAsFood')){const stored=read(),custom={id:customEditId??'custom-'+crypto.randomUUID(),en:name,vi:name,...per100,unit,serving:unit==='serving'?servingGrams:amount,verified:false,source:'User-entered estimate'};const foods=customEditId?stored.customFoods.map(f=>f.id===customEditId?custom:f):stored.customFoods.some(f=>f.en===name||f.vi===name)?stored.customFoods:[...stored.customFoods,custom];save({...stored,customFoods:foods});}}
  catch(error){if(photoId)mealPhotoStore('readwrite',s=>s.delete(photoId)).catch(()=>{});message(error.message==='file'?'saveFileError':'storageError');return;}finally{button.disabled=false;}
  if(photoId&&old?.photo)mealPhotoStore('readwrite',s=>s.delete(old.photo)).catch(()=>{});editId=null;favoriteId=null;selectedFood=null;customEditId=null;query='';render();
 };
 render();
}
