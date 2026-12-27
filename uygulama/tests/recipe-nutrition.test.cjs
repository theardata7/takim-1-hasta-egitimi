const test=require("node:test");
const assert=require("node:assert/strict");
const { recipes,ingredients }=require("../src/data/recipe-library.cjs");
const { calculateRecipeNutrition,ingredientNutrition,recipeNutritionById }=require("../src/data/recipe-nutrition.cjs");
const { reference }=require("../src/data/recipe-ingredients-nutrition.json");
const photoIds=require("../src/data/recipe-photo-ids.json");
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, a+" ≠ "+b);
test("all 139 ingredients have energy and macro references; all 178 recipes and photos are covered",()=>{
  assert.equal(ingredients.length,139);
  for(const ingredient of ingredients){
    const ref=reference[ingredient.id];assert.ok(ref&&(ref.ndb||ref.url));
    assert.ok(ref.values.slice(0,4).every(x=>Number.isFinite(x)&&x>=0));
  }
  assert.equal(recipeNutritionById.size,178);
  assert.deepEqual(photoIds,recipes.map(r=>r.id));
  for(const recipe of recipes){
    const n=calculateRecipeNutrition(recipe);
    assert.ok(n.kalori>0 && n.inputGrams>0);
    for(const key of ["protein","karbonhidrat","yag"]) assert.ok(Number.isFinite(n[key])&&n[key]>=0);
    const expected=recipe.ingredients.reduce((sum,i)=>sum+i.grams*ingredientNutrition(recipe,i).values[0]/100,0);
    close(calculateRecipeNutrition(recipe,recipe.servings).kalori,expected);
    close(n.kalori,expected/recipe.servings);
    close(calculateRecipeNutrition(recipe,0.5).kalori,n.kalori/2);
    close(calculateRecipeNutrition(recipe,2).protein,n.protein*2);
  }
});
test("boiled chickpeas and dry chickpeas use distinct ingredient composition",()=>{
  const hummus=recipes.find(r=>r.id==="t4-t27");
  const falafel=recipes.find(r=>r.id==="t4-t60");
  assert.equal(ingredientNutrition(hummus,hummus.ingredients.find(i=>i.id==="M035")).values[0],164);
  assert.equal(ingredientNutrition(falafel,falafel.ingredients.find(i=>i.id==="M035")).values[0],364);
});
test("unknown micronutrients stay unknown and invalid servings are rejected",()=>{
  const labne=recipes.find(r=>r.ingredients.some(i=>i.id==="M189"));
  assert.equal(calculateRecipeNutrition(labne).seker,undefined);
  for(const x of [0,-1,25,NaN,Infinity]) assert.throws(()=>calculateRecipeNutrition(recipes[0],x),RangeError);
});
