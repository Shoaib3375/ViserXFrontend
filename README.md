# ViserX Admin (frontend)

Vue 3 admin dashboard for the VISER X Software Engineer (Mid Level) practical assessment. It signs in with a JWT and manages products and categories through the Laravel REST API in [Shoaib3375/viserXbackend](https://github.com/Shoaib3375/viserXbackend).

## Features

- Sign in and log out with JWT; protected routes with redirects back to the page you wanted
- Access token kept in memory only; the session survives reloads through an `HttpOnly` refresh-token cookie and is renewed silently when the token expires
- Dashboard with the total number of products and categories and the five most recent products
- Product list showing name, description, price, **category name** and actions, with pagination
- Create and edit products with a category dropdown, client-side checks and per-field API validation errors
- Category list with product counts, plus create, edit and delete
- Delete confirmation dialogs; a clear message when the API refuses to delete a category that still has products
- Loading, empty, error and "not found" states, and success messages after every change
- Responsive layout: a sidebar on large screens and a menu button on small ones

## Technology stack

| Area | Choice |
|---|---|
| Framework | Vue 3 (Composition API, `<script setup>`), JavaScript |
| Build tool | Vite 8 |
| Routing | Vue Router 4 |
| HTTP | Axios (one shared instance with interceptors) |
| Styling | Tailwind CSS 4 |
| State | Small composables (`useAuth`, `useFlash`); Pinia was not needed |

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (required by Vite 8) and npm
- The backend API running locally (see its README). By default it is served at `http://127.0.0.1:8000`.

## Installation

```bash
git clone https://github.com/Shoaib3375/ViserXFrontend.git
cd ViserXFrontend
npm install
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
```

## Environment configuration

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base URL the browser uses for API calls. Keep `/api`, so calls go through the same-origin proxy that the refresh cookie needs |
| `VITE_API_PROXY_TARGET` | `http://127.0.0.1:8000` | Where the dev and preview servers forward `/api` (the Laravel API). Only `vite.config.js` reads it; it is not shipped to the browser |

```dotenv
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://127.0.0.1:8000
```

If a variable is missing, the default above applies. Vite reads `.env` files when the dev server or build starts, so restart `npm run dev` after editing them. `VITE_` variables are embedded in the built JavaScript, so never put secrets in them.

### Connecting to the backend API

1. Start the API and its queue worker (`php artisan serve` and `php artisan queue:work` in the backend folder).
2. Point the proxy at it with `VITE_API_PROXY_TARGET`. For example, if port 8000 is taken and you start the API with `php artisan serve --port=8010`, use `http://127.0.0.1:8010`.
3. Open the app at `http://localhost:5173`. The browser only talks to the Vite server, which forwards `/api` to Laravel, so the app and the API share one origin. The refresh cookie is first-party and CORS is not involved.

If you set `VITE_API_BASE_URL` to an absolute URL instead, the API must be on the same site (the same host name, any port), and the backend's `FRONTEND_URL` must list this app's origin. The API refuses login requests from other sites, and the `SameSite=Strict` refresh cookie is never sent across sites.

The dev server uses port 5173 and the preview server 4173, both with `strictPort`, so they fail to start instead of silently moving to another port.

## Running

```bash
npm run dev        # development server at http://localhost:5173
```

Sign in with the demo account that the backend's seeder creates for local use: **`admin@example.com` / `password`**. The login page shows this hint only on the development server.

## Production build

```bash
npm run build      # outputs static files to dist/
npm run preview    # serves dist/ at http://localhost:4173, with the same /api proxy
```

To deploy, serve `dist/` and the Laravel API from the same origin over HTTPS, for example with a reverse proxy that sends `/api` to Laravel and everything else to `dist/`. The app uses HTML5 history routing (`/products/12/edit`), so unknown paths must fall back to `index.html`.

The build adds a Content-Security-Policy `<meta>` tag that only allows scripts, styles and API calls from the app's own origin. Browsers ignore `frame-ancestors` in a `<meta>` tag, so also send `Content-Security-Policy: frame-ancestors 'none'` (or `X-Frame-Options: DENY`) as an HTTP header from the web server.

## Authentication (JWT)

1. **Sign in.** The login form posts `email` and `password` to `POST /api/login`. The JSON response holds a 15-minute access token (`access_token`, `expires_in`) and the user. The same response sets the refresh token as an `HttpOnly` cookie, which this code never sees.
2. **Session state.** `src/services/tokenStore.js` keeps the access token in memory only. `src/composables/useAuth.js` holds the user and the login, refresh and logout logic.
3. **Every request.** `src/services/api.js` is the only Axios instance. Its request interceptor adds `Authorization: Bearer <access token>` to every call.
4. **Page loads.** A reload clears memory, so the first navigation calls `POST /api/refresh`. The browser attaches the cookie, and the API answers with a new access token and a new cookie. Without a valid cookie, protected routes redirect to `/login?redirect=<path>`, and after signing in you return to that page.
5. **Expiry.** Before each navigation, the router guard checks the token's `exp` claim (decoded without verifying the signature; the server stays the authority). An expired token is renewed before the page loads. If an API call still gets a `401`, the response interceptor renews the token once and replays the request.
6. **No overlapping refreshes.** Each refresh token works only once, so refreshes never run in parallel. Callers in a tab share one request, and the Web Locks API makes tabs take turns.
7. **Session over.** When renewal fails (the refresh token expired, was revoked, or was reused), the session is cleared and the app redirects to `/login?expired=1` with a "session expired" notice.
8. **Logout.** **Log out** calls `POST /api/logout`, renewing an expired access token first. The server blacklists the access token, revokes the refresh token and deletes the cookie. The local session is cleared even if the request fails.

### Token storage and its limits

| Token | Where it lives | Readable by page scripts | Lifetime |
|---|---|---|---|
| Access token (JWT) | memory only: not in `localStorage`, `sessionStorage` or a readable cookie | yes, while the page is open | 15 minutes |
| Refresh token | `HttpOnly; SameSite=Strict; Path=/api` cookie, `Secure` over HTTPS | **no** | 7 days, replaced on every use |

What this protects against:

- **Stolen tokens.** Nothing long-lived is in browser storage that a script could copy. A leaked access token stops working within 15 minutes, and a copied refresh token is detected the first time both copies are used, which ends every session of that user.
- **CSRF.** The cookie is `SameSite=Strict`, the API rejects cross-site requests to register, login, refresh and logout, and it accepts access tokens only in the `Authorization` header, never from cookies or URLs.
- **Rendered content.** API data is always rendered with Vue's escaped text interpolation. There is no `v-html` anywhere, and production builds carry a Content-Security-Policy.

What it cannot protect against: a script running inside the page through an XSS bug can still act as the signed-in user while the page is open. It can call the API through the app, or read the in-memory access token if it can reach it. `HttpOnly` cookies limit how long a stolen session lasts and where it can be used; they do not make XSS harmless. Preventing XSS matters most: escaped output, the CSP, HTTPS and regular dependency audits.

## Pages

| Path | Page |
|---|---|
| `/login` | Sign in (guests only) |
| `/dashboard` | Totals and recent products |
| `/products` | Product list (`?page=` keeps the current page) |
| `/products/create` | Add product |
| `/products/:id/edit` | Edit product |
| `/categories` | Category list |
| `/categories/create` | Add category |
| `/categories/:id/edit` | Edit category |
| anything else | 404 page |

## Project structure

```text
src/
  main.js                 creates the app, registers the router and the session handlers
  router/index.js         routes, the authentication guard and session restore on page load
  services/
    api.js                the Axios instance: Bearer header, renew-and-replay on 401
    tokenStore.js         the access token, in memory only
    auth.js, products.js, categories.js   one function per API endpoint
  composables/
    useAuth.js            session state: login, refresh, logout, fetchMe
    useFlash.js           success/error messages that survive a redirect
    usePaginatedList.js   loads a page of results and keeps ?page= in the URL
  layouts/AppLayout.vue   sidebar, top bar with the user's name and Log out
  views/                  Login, Dashboard, NotFound, products/*, categories/*
  components/             ProductForm, CategoryForm, ConfirmDialog, PaginationNav,
                          FormField, BaseAlert, FlashMessage, EmptyState,
                          LoadingSpinner, IconSpinner, PageHeader
  utils/                  errors (API messages, 422 fields), format (prices),
                          jwt (exp check), redirect (safe redirects), validation
vite.config.js            /api proxy for dev and preview, production CSP
```

## Verification

- `npm run build` completes without errors or warnings.
- A Playwright script drove the full flow in Microsoft Edge against the real API and a MySQL database. It covered sign-in, dashboard totals, the product list with category names and pagination, validation messages, creating, editing and deleting a product (with the confirmation dialog), the not-found page, creating a category (with a duplicate name rejected by the API), editing it, the 409 message for a category that still has products, deleting an empty category, the mobile menu, logout, and that every protected API call carried the Bearer token.
- A second script checked the token handling with the API set to 1-minute access tokens:
  - The refresh cookie is `HttpOnly`, `SameSite=Strict` and limited to `/api`, and no token is readable through `document.cookie`, `localStorage` or `sessionStorage`.
  - A reload restores the session, and two tabs loading at once both stay signed in.
  - An expired token is renewed before navigating, and a request that got a 401 is renewed and replayed.
  - Logout deletes the cookie, and a later reload does not restore the session.
- The production build, served by `npm run preview`, was used across the main screens with no Content-Security-Policy violations or script errors. A deliberately injected inline script was blocked and reported.

## AI usage

AI assistance is disclosed in [AI_USAGE.md](AI_USAGE.md).
