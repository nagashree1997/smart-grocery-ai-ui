import { getProducts } from "./api/productApi.js";
import { getCart, addToCart, removeFromCart } from "./api/cartApi.js";
const $ = id => document.getElementById(id);
const icons = { Apples: "🍎", Milk: "🥛", Bread: "🍞", Rice: "🍚", Eggs: "🥚", Bananas: "🍌", Tomatoes: "🍅", Potatoes: "🥔" };
const currency = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n) || 0);
const state = { search: "", category: "", busy: false };
let toastTimer;
function notify(message) { const el = $("toast"); el.textContent = message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 3500); }
function node(tag, cls, text) { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; }
async function products() {
    const grid = $("productGrid"); grid.replaceChildren(node("div", "empty", "Loading groceries..."));
    try {
        const list = await getProducts(state);
        $("resultCount").textContent = `Showing ${list.length} product${list.length === 1 ? "" : "s"}`;
        grid.replaceChildren();
        if (!list.length) { grid.append(node("div", "empty", "No products found. Try another search or category.")); return; }
        for (const p of list) {
            const card = node("article", "product-card"); const visual = node("div", "product-visual");
            visual.append(node("span", "", icons[p.name] || "🛍️"), node("div", "badge", p.stock > 0 ? "IN STOCK" : "SOLD OUT"));
            const body = node("div", "product-body"); body.append(node("div", "product-category", p.category), node("h3", "", p.name), node("div", "product-meta", `${p.stock} available`));
            const bottom = node("div", "product-bottom"); const add = node("button", "add-btn", "+ Add"); add.type = "button"; add.disabled = p.stock <= 0;
            add.addEventListener("click", async () => { if (state.busy) return; state.busy = true; add.disabled = true; try { await addToCart(p.id); notify(`${p.name} added to basket`); await cart(); } catch (e) { notify(e.message); } finally { state.busy = false; add.disabled = p.stock <= 0; } });
            bottom.append(node("strong", "price", currency(p.price)), add); body.append(bottom); card.append(visual, body); grid.append(card);
        }
    } catch (e) { grid.replaceChildren(node("div", "empty", e.message)); $("resultCount").textContent = "Unable to load products"; }
}
async function cart() {
    const lines = $("cartLines"); lines.replaceChildren(node("p", "", "Loading basket..."));
    try {
        const data = await getCart(); lines.replaceChildren(); let count = 0;
        if (!data.items.length) lines.append(node("p", "empty", "Your basket is empty. Add something fresh!"));
        for (const item of data.items) {
            count += item.quantity; const row = node("div", "cart-line");
            const detail = node("div"); detail.append(node("strong", "", item.name), node("small", "", `${item.quantity} × ${currency(item.price)}`));
            const action = node("div"); action.append(node("strong", "", currency(item.subtotal)));
            const remove = node("button", "remove-btn", "Remove"); remove.type = "button"; remove.addEventListener("click", async () => { remove.disabled = true; try { await removeFromCart(item.productId); notify("Item removed"); await cart(); } catch (e) { notify(e.message); remove.disabled = false; } }); action.append(remove);
            row.append(node("div", "cart-emoji", icons[item.name] || "🛍️"), detail, action); lines.append(row);
        }
        $("cartCount").textContent = String(count); $("cartTotal").textContent = currency(data.total);
    } catch (e) { lines.replaceChildren(node("p", "empty", e.message)); }
}
function toggleCart(open) { $("cartPanel").classList.toggle("open", open); $("cartPanel").setAttribute("aria-hidden", String(!open)); $("overlay").hidden = !open; if (open) $("cartClose").focus(); else $("cartOpen").focus(); }
$("cartOpen").addEventListener("click", () => toggleCart(true)); $("cartClose").addEventListener("click", () => toggleCart(false)); $("continueShopping").addEventListener("click", () => toggleCart(false)); $("overlay").addEventListener("click", () => toggleCart(false)); document.addEventListener("keydown", e => { if (e.key === "Escape" && $("cartPanel").classList.contains("open")) toggleCart(false); });
let searchTimer; $("search").addEventListener("input", e => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { state.search = e.target.value.trim(); products(); }, 250); });
$("filters").addEventListener("click", e => { const btn = e.target.closest("button[data-category]"); if (!btn) return; state.category = btn.dataset.category; for (const b of $("filters").querySelectorAll("button")) b.classList.toggle("active", b === btn); products(); });
products(); cart();
