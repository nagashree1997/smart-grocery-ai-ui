import { request } from "./apiClient.js";
export const getCart = () => request("/cart");
export const addToCart = (productId, quantity = 1) => request("/cart", { method: "POST", body: JSON.stringify({productId, quantity}) });
export const removeFromCart = productId => request(`/cart/${encodeURIComponent(productId)}`, { method: "DELETE" });
