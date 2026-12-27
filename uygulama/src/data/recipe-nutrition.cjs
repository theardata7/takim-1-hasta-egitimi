// All nutrient values are per 100 g of the selected edible ingredient reference.
// The source recipes give input weights, not measured cooked yield.
const { recipes } = require("./recipe-library.cjs");
const { fields, reference } = require("./recipe-ingredients-nutrition.json");
const cookedChickpeas = new Set(["t4-t21","t4-t27","t4-t30","t4-t88","t4-t137","t4-t193"]);
const referenceKey = (recipe, ingredient) => {
  if (ingredient.id === "M035" && cookedChickpeas.has(recipe.id)) return "M035-cooked";
  if (ingredient.id === "M030" && recipe.id === "t4-t419") return "M030-cooked";
  if (ingredient.id === "M235" && recipe.id === "t4-t922") return "M235-cooked";
  if (ingredient.id === "M069" && recipe.id === "t4-t246") return "M069-fresh";
  return ingredient.id;
};
function ingredientNutrition(recipe, ingredient) {
  const ref = reference[referenceKey(recipe, ingredient)];
  if (!ref || !Number.isFinite(ingredient.grams) || ingredient.grams <= 0) {
    throw new Error("Missing ingredient nutrition: " + ingredient.id);
  }
  return ref;
}
function calculateRecipeNutrition(recipe, portions = 1) {
  if (!Number.isFinite(portions) || portions <= 0 || portions > 24 || !(recipe.servings > 0)) {
    throw new RangeError("Invalid portion count");
  }
  const totals = Array(fields.length).fill(0);
  let inputGrams = 0;
  for (const ingredient of recipe.ingredients) {
    const factor = ingredient.grams * portions / recipe.servings / 100;
    const { values } = ingredientNutrition(recipe, ingredient);
    inputGrams += factor * 100;
    for (let i = 0; i < fields.length; i++) {
      if (values[i] == null || !Number.isFinite(values[i])) totals[i] = null;
      else if (totals[i] !== null) totals[i] += values[i] * factor;
    }
  }
  const result = { inputGrams };
  for (let i = 0; i < fields.length; i++) {
    if (totals[i] !== null) result[fields[i]] = totals[i];
  }
  return result;
}
const recipeById = new Map(recipes.map(r => [r.id, r]));
const recipeNutritionById = new Map(recipes.map(r => [r.id, calculateRecipeNutrition(r)]));
module.exports = { calculateRecipeNutrition, ingredientNutrition, recipeById, recipeNutritionById };
