import { config } from "../config.js";
async function recipeRequest(path, body) {
  let response;
  try {
    response = await fetch(`${config.recipeApiBaseUrl}${path}`, {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
    });
  } catch { throw new Error("Cannot reach the recipe AI service. Check FastAPI and CORS."); }
  if (!response.ok) {
    let message = `Recipe API returned ${response.status}`;
    try { const error = await response.json(); if (typeof error.detail === "string") message = error.detail; } catch {}
    throw new Error(message);
  }
  return response.json();
}
export const suggestRecipes = ingredients => recipeRequest("/recipes/suggest", {ingredients,maxRecipes:5});
export const getRecipeDetails = (suggestionId,recipeId) => recipeRequest("/recipes/details",{suggestionId,recipeId});
