const env = window.APP_CONFIG;

function baseUrl(value, name) {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`Missing ${name} in config/env.js`);
    }

    const url = new URL(value);

    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error(`Invalid ${name}`);
    }

    return url.href.replace(/\/+$/, "");
}

const groceryApiBaseUrl = baseUrl(
    env?.groceryApiBaseUrl ?? env?.apiBaseUrl,
    "groceryApiBaseUrl"
);

export const config = Object.freeze({
    apiBaseUrl: groceryApiBaseUrl,
    groceryApiBaseUrl,
    recipeApiBaseUrl: baseUrl(
        env?.recipeApiBaseUrl,
        "recipeApiBaseUrl"
    )
});