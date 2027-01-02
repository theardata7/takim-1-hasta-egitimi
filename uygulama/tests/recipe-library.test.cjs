const { test }=require('node:test');
const assert=require('node:assert/strict');
const {recipes,ingredients,normalize,recipeMatch,filterRecipes,scaleIngredients,addToShopping,parsePreferences}=require('../src/data/recipe-library.cjs');
test('imported catalogue has valid distinct recipes, quantities, ingredients and steps',()=>{
 assert.equal(recipes.length,178);assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
 const ids=new Set(ingredients.map(i=>i.id));
 for(const r of recipes){assert.ok(r.title&&r.servings>0&&r.minutes>0&&r.steps.length>0&&r.ingredients.length>0);assert.ok(r.ingredients.every(i=>ids.has(i.id)&&Number.isFinite(i.grams)&&i.grams>0));}
});
test('Turkish keyboard variants and ingredient search work',()=>{
 assert.equal(normalize('ÇİĞ İŞİ'),normalize('cig isi'));
 const results=filterRecipes({query:'mercimek corbasi'});assert.ok(results.some(x=>x.recipe.title==='Mercimek Çorbası'));
 assert.ok(filterRecipes({query:'domates',category:'Salata'}).length>0);
});
test('pantry matches presence, not quantity; entirely present recipe ranks first',()=>{
 const r=recipes[0],pantry=r.ingredients.map(i=>i.id);
 assert.equal(recipeMatch(r,pantry).percent,100);
 assert.equal(recipeMatch(r,[]).missing.length,r.ingredients.length);
 assert.equal(filterRecipes({pantry,matchOnly:true})[0].match.percent,100);
});
test('portion scaling, combining shopping grams, check state and malformed storage',()=>{
 const r=recipes[0],scaled=scaleIngredients(r,r.servings*2);
 assert.equal(scaled[0].grams,r.ingredients[0].grams*2);
 const added=addToShopping([],scaled);const twice=addToShopping(added,scaled);
 assert.equal(twice[0].grams,scaled[0].grams*2);assert.equal(twice[0].done,false);
 assert.deepEqual(parsePreferences('invalid'),{pantry:[],favorites:[],shopping:[]});
 assert.deepEqual(parsePreferences(JSON.stringify({pantry:['unknown'],favorites:[r.id,r.id],shopping:[{id:'unknown',grams:5}]})),{pantry:[],favorites:[r.id],shopping:[]});
});
