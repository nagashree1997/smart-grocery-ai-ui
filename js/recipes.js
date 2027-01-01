import { config } from "./config.js";
import { suggestRecipes, getRecipeDetails } from "./api/recipeApi.js";
const $ = id => document.getElementById(id);
const el = (tag,text) => {const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
const setMessage = text => {$("message").textContent=text;};
const setBusy = busy => {for(const id of ["findRecipes","useCart"])$(id).disabled=busy;};
let suggestionId="";
$("useCart").addEventListener("click",async()=>{
  setBusy(true);setMessage("Loading ingredients from your basket...");
  try {
    const response=await fetch(`${config.groceryApiBaseUrl}/cart`);
    if(!response.ok)throw new Error(`Cart API returned ${response.status}`);
    const cart=await response.json();
    const names=(cart.items||[]).map(item=>item.name).filter(Boolean);
    if(!names.length)throw new Error("Your basket is empty. Enter ingredients manually.");
    $("ingredients").value=[...new Set(names)].join(", ");setMessage("Cart ingredients loaded. Click Find recipes.");
  }catch(error){setMessage(error.message||"Could not load cart. Check Spring Boot and CORS.");}
  finally{setBusy(false);}
});
$("manualMode").addEventListener("click",()=>{$("ingredients").focus();setMessage("Enter ingredients separated by commas.");});
$("findRecipes").addEventListener("click",async()=>{
  const ingredients=[...new Set($("ingredients").value.split(",").map(s=>s.trim()).filter(Boolean))];
  if(!ingredients.length){setMessage("Enter at least one ingredient.");return;}
  if(ingredients.length>30 || ingredients.some(x=>x.length>80)){setMessage("Use at most 30 ingredients, each under 81 characters.");return;}
  setBusy(true);setMessage("Finding recipe ideas...");$("suggestions").hidden=true;$("detail").hidden=true;
  try {
    const data=await suggestRecipes(ingredients);suggestionId=data.suggestionId;
    const cards=$("recipeCards");cards.replaceChildren();
    for(const recipe of data.recipes){
      const card=el("article");card.className="card";
      const title=el("h3",recipe.name),description=el("p",recipe.description),button=el("button","View full recipe");button.type="button";
      button.addEventListener("click",()=>showDetails(recipe.id));card.append(title,description,button);cards.append(card);
    }
    $("suggestions").hidden=false;setMessage(`${data.recipes.length} recipe suggestions found.`);$("suggestions").scrollIntoView({behavior:"smooth"});
  }catch(error){setMessage(error.message);}finally{setBusy(false);}
});
async function showDetails(recipeId){
  setMessage("Generating the complete recipe...");
  try {
    const data=await getRecipeDetails(suggestionId,recipeId);const body=$("detailBody");body.replaceChildren();
    body.append(el("h2",data.name),el("p",`Preparation: ${data.preparationTimeMinutes} min · Cooking: ${data.cookingTimeMinutes} min · Servings: ${data.servings}`));
    const grid=el("div");grid.className="detail-grid";const left=el("div"),right=el("div");
    left.append(el("h3","Ingredients"));const ul=el("ul");
    for(const ingredient of data.ingredients){const li=el("li",`${ingredient.name} (${ingredient.quantity}) ${ingredient.available?"✓ Available":"• Missing"}`);li.className=ingredient.available?"available":"missing";ul.append(li);}left.append(ul);
    right.append(el("h3","Instructions"));const ol=el("ol");for(const step of data.instructions)ol.append(el("li",step));right.append(ol);
    if(data.tips?.length){right.append(el("h3","Tips"));const tips=el("ul");for(const tip of data.tips)tips.append(el("li",tip));right.append(tips);}
    grid.append(left,right);body.append(grid);$("suggestions").hidden=true;$("detail").hidden=false;setMessage("");$("detail").scrollIntoView({behavior:"smooth"});
  }catch(error){setMessage(error.message);}
}
$("backToSuggestions").addEventListener("click",()=>{$("detail").hidden=true;$("suggestions").hidden=false;$("suggestions").scrollIntoView({behavior:"smooth"});});
