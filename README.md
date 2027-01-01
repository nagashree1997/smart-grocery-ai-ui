# FreshBasket | Smart Grocery UI

A lightweight, responsive grocery-shopping frontend built with **HTML, CSS, and vanilla JavaScript**. It connects to a **Spring Boot REST API** to browse products, search and filter groceries, and manage a shopping cart.

## Features

- Browse grocery products with names, categories, prices, and stock availability.
- Search products by name and filter by category.
- Add products to the cart and remove them.
- View cart quantities, subtotals, and total calculated by the backend.
- See loading, empty-state, and error messages.
- Use a responsive interface with a slide-out shopping cart.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript (ES modules) |
| API communication | Fetch API, JSON |
| Backend integration | Spring Boot REST API (separate project) |
| Currency display | `Intl.NumberFormat` with `en-IN` / INR |

## Project structure

```text
smart-grocery-ai-ui/
├── config/
│   └── env.js                # Runtime API base URL
├── css/
│   └── main.css              # Application styling
├── js/
│   ├── api/
│   │   ├── apiClient.js      # Shared HTTP request helper
│   │   ├── cartApi.js        # Cart endpoints
│   │   └── productApi.js     # Product endpoints
│   ├── config.js             # Validates and exposes API configuration
│   └── main.js               # DOM rendering and user interactions
├── .gitignore
├── index.html                # Application page
└── README.md
```

## Prerequisites

- A modern web browser.
- A local static web server for the frontend (recommended for ES modules).
- The separately running Spring Boot grocery backend.

## Getting started

1. Start the Spring Boot backend using its own project instructions. The frontend's current configuration expects the API at `http://localhost:8080/smart-grocery/api`.
2. Check `config/env.js`:

   ```javascript
   window.APP_CONFIG = {
     apiBaseUrl: "http://localhost:8080/smart-grocery/api"
   };
   ```

3. Serve the frontend directory over HTTP. For example, if Python is installed, run this command from the project root:

   ```bash
   python -m http.server 5500
   ```

4. Open `http://localhost:5500` in your browser.
5. Ensure the backend's CORS configuration permits the frontend origin you use (for example, `http://localhost:5500`).

> `localhost` is a development setting. Configure a reachable HTTPS API URL for production deployments.

## API integration

The frontend expects the following endpoints relative to `apiBaseUrl`:

| Method | Path | Frontend usage |
| --- | --- | --- |
| GET | `/products` | Retrieve products; optional `search` and `category` query parameters |
| GET | `/cart` | Retrieve cart items and totals |
| POST | `/cart` | Add a product using JSON `{ "productId": ..., "quantity": 1 }` |
| DELETE | `/cart/{productId}` | Remove a product from the cart |

`js/api/apiClient.js` centralizes `fetch()` calls, JSON request headers, JSON response parsing, and API error messages. Actual response schemas and backend validation rules are defined by the separate Spring Boot project.

## How the frontend works

1. `index.html` loads `config/env.js` and then `js/main.js` as an ES module.
2. `js/config.js` checks that an API URL is configured and uses an HTTP(S) scheme.
3. `js/main.js` requests products and cart data through the API modules.
4. Product cards and cart rows are created using DOM APIs.
5. Search input is debounced before requesting matching products.
6. Add/remove buttons call the cart API and refresh the cart display.

## Security notes

### HTML rendering and XSS

The reviewed frontend deliberately displays API-provided product names, categories, cart data, and error messages as **text**, using `textContent` and DOM node creation. It does not use `innerHTML` to render these values.

```javascript
function node(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}
```

This helps prevent HTML from being interpreted or executed when displaying untrusted text. **It is output-safe rendering, not HTML sanitization.** An HTML sanitizer is not needed for these plain-text display paths. If rich user-supplied HTML is introduced later, review and sanitize it with an appropriate maintained library before rendering.

### API and input handling

- `URLSearchParams` encodes product search and category query parameters.
- `encodeURIComponent` encodes the product ID in the cart DELETE URL.
- JSON responses are parsed by the shared API client.
- URL encoding is **not** a substitute for server-side validation, authorization, or parameterized database queries.
- Cart quantities, product IDs, stock availability, and other inputs must be validated on the backend.

### CORS

CORS is configured on the **Spring Boot backend**, not in this frontend repository. It controls browser access to cross-origin responses; it does **not** sanitize HTML or prevent XSS. Configure explicit allowed origins, methods, and headers appropriate for the deployment.

### Configuration and deployment

- `config/env.js` is publicly accessible browser-side configuration: **do not put secrets or private API keys in it**.
- Use HTTPS in production.
- Consider a suitable Content Security Policy and other browser security headers.
- Review backend authentication, authorization, database access, and CORS independently.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Cannot connect to grocery API | Confirm Spring Boot is running and `apiBaseUrl` is correct |
| CORS error in browser console | Allow the actual frontend origin in backend CORS configuration |
| Products do not load | Check the `/products` endpoint, response shape, and browser Network tab |
| Cart does not update | Check `/cart` endpoints and backend error responses |
| Module loading errors | Serve the project over HTTP rather than opening `index.html` directly as a local file |

## AI recipe integration (Phase 1)

The UI covers both the core **FreshBasket grocery experience** (`index.html`) and the **AI recipe flow** (`recipes.html`), connecting to two separately hosted backends:

- **Grocery & Cart UI (`index.html` -> Spring Boot API):** Browse products, manage the cart, and read cart state from `http://localhost:8080/smart-grocery/api/cart`.
- **Recipe AI UI (`recipes.html` -> FastAPI Service):** Pulls cart item names (`items[].name`) from the Java backend—or accepts manual ingredients—then calls `POST http://localhost:8000/api/v1/recipes/suggest` and `POST http://localhost:8000/api/v1/recipes/details` to show ingredients, availability, instructions, and tips.
- Uses an in-memory, expiring suggestion store on the AI backend (no RAG/ChromaDB in Phase 1). Never expose `GEMINI_API_KEY` in frontend code.

## Current review scope

The frontend files `main.js`, `apiClient.js`, `productApi.js`, `cartApi.js`, `config.js`, `env.js`, and `index.html` were reviewed for obvious HTML-injection patterns. No obvious DOM-based XSS issue was found in those files. **This is not a penetration test or a guarantee that the full application is secure.** Backend code, runtime behavior, and the new `recipes.html` page require separate review.

## Future enhancements

- Product images and additional product details.
- Cart persistence and checkout flow.
- AI Phase 2 features (dietary filters, quantity/synonym matching, and RAG-backed suggestions).
- Automated frontend tests and accessibility checks.
- Backend security and integration tests.

## Project status

Both UI flows (grocery catalog/cart and AI recipe suggestions) are integrated for local development with the **Spring Boot grocery API** (`localhost:8080`) and **FastAPI Gemini Recipe AI service** (`localhost:8000`).
