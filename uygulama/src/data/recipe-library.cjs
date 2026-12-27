// Data adapted from Takım 4 - Alanya Üniversitesi (MIT); see takim4-LICENSE.txt.
const recipes = [0,1,2,3,4,5].flatMap(i=>{
  // Static requires let Metro bundle the entire offline catalogue on native and web.
  switch(i){
    case 0:return require("./takim4-tarifler-0.json");
    case 1:return require("./takim4-tarifler-1.json");
    case 2:return require("./takim4-tarifler-2.json");
    case 3:return require("./takim4-tarifler-3.json");
    case 4:return require("./takim4-tarifler-4.json");
    default:return require("./takim4-tarifler-5.json");
  }
});
const ingredients = Array.from(new Map(recipes.flatMap(r=>r.ingredients).map(i=>[i.id,{id:i.id,name:i.name,category:i.category}])).values()).sort((a,b)=>a.name.localeCompare(b.name,"tr"));
const ingredientIds = new Set(ingredients.map(i=>i.id));
const recipeIds = new Set(recipes.map(r=>r.id));
const normalize = s=>String(s??"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").trim();
const emptyPrefs = ()=>({pantry:[],favorites:[],shopping:[]});
function parsePreferences(raw){
  if(!raw)return emptyPrefs();
  try{
    const p=JSON.parse(raw);
    const valid=(arr,ids)=>Array.isArray(arr)?[...new Set(arr.filter(id=>ids.has(id)))]:[];
    const unique=new Map();
    if(Array.isArray(p.shopping))for(const x of p.shopping)
      if(x&&ingredientIds.has(x.id)&&Number.isFinite(x.grams)&&x.grams>0&&x.grams<=1000000)
        unique.set(x.id,{id:x.id,grams:x.grams,done:x.done===true});
    return {pantry:valid(p.pantry,ingredientIds),favorites:valid(p.favorites,recipeIds),shopping:[...unique.values()]};
  }catch{return emptyPrefs();}
}
function recipeMatch(recipe, pantry){
  const set=new Set(pantry),missing=recipe.ingredients.filter(i=>!set.has(i.id)),have=recipe.ingredients.length-missing.length;
  return {have,missing,total:recipe.ingredients.length,percent:Math.round(100*have/Math.max(1,recipe.ingredients.length))};
}
function filterRecipes({query="",category="Tümü",quick=false,favoritesOnly=false,favorites=[],pantry=[],matchOnly=false}={}){
 const words=normalize(query).split(/\s+/).filter(Boolean);
 const list=recipes.filter(r=>{
  if(category!=="Tümü"&&r.category!==category)return false;
  if(quick&&r.minutes>30)return false;
  if(favoritesOnly&&!favorites.includes(r.id))return false;
  const text=normalize([r.title,r.category,r.cuisine,...r.ingredients.map(i=>i.name)].join(" "));
  return words.every(w=>text.includes(w));
 }).map(recipe=>({recipe,match:recipeMatch(recipe,pantry)}));
 if(matchOnly&&pantry.length)return list.filter(x=>x.match.have>0).sort((a,b)=>b.match.percent-a.match.percent||a.match.missing.length-b.match.missing.length||a.recipe.minutes-b.recipe.minutes);
 return list;
}
function scaleIngredients(recipe,servings){
 if(!Number.isFinite(servings)||servings<1||servings>24)throw new RangeError("Invalid servings");
 return recipe.ingredients.map(i=>({...i,grams:Math.round(i.grams*servings/recipe.servings*10)/10}));
}
function addToShopping(items, additions){
 const list=new Map(items.map(x=>[x.id,{...x}]));
 for(const x of additions){
  if(!ingredientIds.has(x.id)||!Number.isFinite(x.grams)||x.grams<=0)continue;
  const old=list.get(x.id);list.set(x.id,{id:x.id,grams:Math.min(1000000,Math.round(((old?.grams??0)+x.grams)*10)/10),done:false});
 }
 return [...list.values()];
}
module.exports={recipes,ingredients,normalize,emptyPrefs,parsePreferences,recipeMatch,filterRecipes,scaleIngredients,addToShopping};
