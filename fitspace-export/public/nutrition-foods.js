// Offline starter catalogue. Only USDA-linked entries are marked verified;
// Vietnamese mixed dishes remain estimates because recipes and portions vary.
export const nutritionFoods = [
  {id:'usda-rice-cooked',en:'White rice, cooked',vi:'Cơm trắng (cơm chín)',kcal:130,protein:2.69,carbs:28.17,fat:.28,unit:'g',serving:150,servingEn:'1 bowl',servingVi:'1 chén',verified:true,source:'USDA FoodData Central · FDC 169757',url:'https://fdc.nal.usda.gov/fdc-app.html#/food-details/169757/nutrients'},
  {id:'rice-estimate',en:'Cooked jasmine rice (estimate)',vi:'Cơm trắng (ước tính)',kcal:130,protein:2.7,carbs:28.2,fat:.3,unit:'g',serving:150,servingEn:'1 bowl',servingVi:'1 chén',verified:false,source:'FITSPACE estimate; recipe dependent'},
  {id:'pho-bo',en:'Phở bò (beef pho)',vi:'Phở bò',kcal:75,protein:5.5,carbs:9,fat:1.8,unit:'g',serving:600,servingEn:'1 bowl (~600 g)',servingVi:'1 tô (~600 g)',verified:false,source:'FITSPACE estimate; broth and toppings vary'},
  {id:'pho-ga',en:'Phở gà (chicken pho)',vi:'Phở gà',kcal:68,protein:5.2,carbs:8.2,fat:1.4,unit:'g',serving:600,servingEn:'1 bowl (~600 g)',servingVi:'1 tô (~600 g)',verified:false,source:'FITSPACE estimate; broth and toppings vary'},
  {id:'bun-cha',en:'Bún chả',vi:'Bún chả',kcal:165,protein:8,carbs:20,fat:5.5,unit:'g',serving:450,servingEn:'1 serving (~450 g)',servingVi:'1 phần (~450 g)',verified:false,source:'FITSPACE estimate; portion and sauce vary'},
  {id:'banh-mi',en:'Bánh mì thịt (pork sandwich)',vi:'Bánh mì thịt',kcal:245,protein:10,carbs:31,fat:8,unit:'g',serving:180,servingEn:'1 sandwich (~180 g)',servingVi:'1 ổ (~180 g)',verified:false,source:'FITSPACE estimate; filling and bread size vary'},
  {id:'com-ga',en:'Cơm gà (chicken rice)',vi:'Cơm gà',kcal:180,protein:9,carbs:23,fat:5.5,unit:'g',serving:400,servingEn:'1 plate (~400 g)',servingVi:'1 dĩa (~400 g)',verified:false,source:'FITSPACE estimate; recipe dependent'},
  {id:'thit-kho',en:'Thịt kho (braised pork)',vi:'Thịt kho',kcal:235,protein:15,carbs:8,fat:16,unit:'g',serving:120,servingEn:'1 portion (~120 g)',servingVi:'1 phần (~120 g)',verified:false,source:'FITSPACE estimate; cut and recipe vary'},
  {id:'rau-muong',en:'Stir-fried water spinach',vi:'Rau muống xào',kcal:80,protein:2.5,carbs:5,fat:5.5,unit:'g',serving:150,servingEn:'1 side (~150 g)',servingVi:'1 dĩa nhỏ (~150 g)',verified:false,source:'FITSPACE estimate; oil varies'},
  {id:'trung-luoc',en:'Boiled egg',vi:'Trứng luộc',kcal:155,protein:12.6,carbs:1.1,fat:10.6,unit:'g',serving:50,servingEn:'1 egg (~50 g)',servingVi:'1 quả (~50 g)',verified:false,source:'FITSPACE estimate; egg size varies'},
  {id:'chuoi',en:'Banana',vi:'Chuối',kcal:89,protein:1.1,carbs:22.8,fat:.3,unit:'g',serving:120,servingEn:'1 medium banana',servingVi:'1 quả vừa',verified:false,source:'FITSPACE estimate; size varies'},
  {id:'sua-tuoi',en:'Unsweetened whole milk',vi:'Sữa tươi không đường',kcal:61,protein:3.2,carbs:4.8,fat:3.3,unit:'ml',serving:240,servingEn:'1 cup (240 ml)',servingVi:'1 ly (240 ml)',verified:false,source:'FITSPACE estimate; brand varies'},
  {id:'uc-ga',en:'Chicken breast, cooked',vi:'Ức gà chín',kcal:165,protein:31,carbs:0,fat:3.6,unit:'g',serving:120,servingEn:'1 portion (~120 g)',servingVi:'1 phần (~120 g)',verified:false,source:'FITSPACE estimate; cooking method varies'},
  {id:'dau-hu',en:'Firm tofu',vi:'Đậu hũ',kcal:144,protein:17,carbs:3,fat:9,unit:'g',serving:100,servingEn:'1 block portion (100 g)',servingVi:'1 phần (100 g)',verified:false,source:'FITSPACE estimate; product varies'},
  {id:'custom-search',en:'Custom food',vi:'Thực phẩm tự nhập',kcal:null,protein:null,carbs:null,fat:null,unit:'g',serving:100,servingEn:'100 g',servingVi:'100 g',verified:false,source:'User-entered estimate'}
];

export function searchNutritionFoods(query, foods=nutritionFoods) {
  const normalize = value => String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLocaleLowerCase();
  const needle=normalize(query).trim();
  return foods.filter(food=>!needle || normalize(`${food.en} ${food.vi}`).includes(needle));
}
