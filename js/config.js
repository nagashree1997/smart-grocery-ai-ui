const raw = window.APP_CONFIG?.apiBaseUrl;
if (!raw || typeof raw !== "string") throw new Error("Missing API URL: configure config/env.js");
const url = new URL(raw);
if (!["http:", "https:"].includes(url.protocol)) throw new Error("API URL must use HTTP(S)");
export const config = Object.freeze({ apiBaseUrl: url.href.replace(/\/+$/, "") });
