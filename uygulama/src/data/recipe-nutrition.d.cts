import type { Recipe, Ingredient } from "./recipe-library.cjs";
export type Nutrition = { inputGrams:number; kalori:number; protein:number; karbonhidrat:number; yag:number; lif?:number; seker?:number; sodyum?:number; potasyum?:number; kalsiyum?:number; demir?:number };
export function calculateRecipeNutrition(recipe:Recipe, portions?:number):Nutrition;
export function ingredientNutrition(recipe:Recipe, ingredient:Ingredient):{ reference:string; ndb?:string; url?:string; values:(number|null)[] };
export const recipeById:Map<string,Recipe>;
export const recipeNutritionById:Map<string,Nutrition>;
