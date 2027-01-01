import { config } from "../config.js";
export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      ...options,
      headers: { "Accept": "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
    });
  } catch { throw new Error("Cannot connect to the grocery API. Check that Spring Boot is running and CORS is configured."); }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try { const error = await response.json(); if (typeof error.error === "string") message = error.error; } catch {}
    throw new Error(message);
  }
  return response.json();
}
