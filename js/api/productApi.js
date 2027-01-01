import { request } from "./apiClient.js";
export const getProducts = ({search = "", category = ""} = {}) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  const query = params.toString();
  return request(`/products${query ? `?${query}` : ""}`);
};
