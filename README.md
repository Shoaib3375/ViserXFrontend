# ViserX Admin (frontend)

Vue 3 admin dashboard for the VISER X Software Engineer (Mid Level) practical assessment. It signs in with a JWT and manages products and categories through the Laravel REST API in [Shoaib3375/viserXbackend](https://github.com/Shoaib3375/viserXbackend).

## Features

- Sign in and log out with JWT; protected routes with redirects back to the page you wanted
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

The app reads one variable:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000/api` | Base URL of the Laravel API, including `/api`, without a trailing slash |

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

If the variable is missing, the app falls back to the default above. Vite reads `.env` files when the dev server or build starts, so restart `npm run dev` after editing them. `VITE_` variables are embedded in the built JavaScript, so never put secrets in them.

### Connecting to the backend API

1. Start the API and its queue worker (`php artisan serve` and `php artisan queue:work` in the backend folder).
2. Set `VITE_API_BASE_URL` to the API address. For example, if port 8000 is taken and you start the API with `php artisan serve --port=8010`, use `http://127.0.0.1:8010/api`.
3. The browser calls the API directly, so the API must allow this app's origin through CORS. The backend's `FRONTEND_URL` defaults to `http://localhost:5173,http://127.0.0.1:5173`, which matches `npm run dev`. To use `npm run preview` (port 4173) or another address, add that origin to `FRONTEND_URL` in the backend's `.env`, for example `FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173`.

The dev server uses port 5173 with `strictPort`, so it fails to start instead of silently moving to a port that CORS would reject.

## Running

```bash
npm run dev        # development server at http://localhost:5173
```

Sign in with the demo account that the backend's seeder creates for local use: **`admin@example.com` / `password`**. The login page shows this hint only on the development server.

## Production build

```bash
npm run build      # outputs static files to dist/
npm run preview    # serves dist/ at http://localhost:4173 to check the build
```

The app uses HTML5 history routing (`/products/12/edit`). When you deploy `dist/` to a web server, rewrite unknown paths to `index.html`.

## Authentication (JWT)

1. **Sign in.** The login form posts `email` and `password` to `POST /api/login`. The API returns `access_token`, `token_type` (`bearer`), `expires_in` (seconds) and the user.
2. **Session state.** `src/composables/useAuth.js` keeps the token and user in reactive state shared across the app, and `src/services/tokenStore.js` mirrors the token to `localStorage` so a page reload keeps you signed in. After a reload the layout calls `GET /api/me` to show your name.
3. **Every request.** `src/services/api.js` is the only Axios instance. Its request interceptor adds `Authorization: Bearer <token>` to every call.
4. **Protected routes.** Routes under the admin layout have `meta.requiresAuth`. A global `beforeEach` guard sends visitors without a valid token to `/login?redirect=<path>`, and after signing in they return to that page. The guard decodes the token's `exp` claim, without verifying the signature, to notice an expired token before calling the API. The server remains the authority on whether a token is valid.
5. **Expired or invalid tokens.** If the API answers `401` to any request except login and logout, the response interceptor clears the session and redirects to `/login?expired=1`, and the login page explains that the session expired. The interceptor reports the 401 to a handler registered in `main.js`, so the API module never imports the router.
6. **Logout.** **Log out** calls `POST /api/logout`, which blacklists the token on the server, and then clears the local session even if that request fails, for example when the token had already expired.

The backend has no refresh-token endpoint. When the token's lifetime (`JWT_TTL`, 60 minutes by default) ends, you sign in again.

### Token storage and its limits

The token is kept in memory and in `localStorage`. This is simple and survives reloads, but `localStorage` is **not** protected from cross-site scripting (XSS). Any script that runs on this origin, such as an injected script or a compromised dependency, can read the token and use it until it expires or is logged out.

What this app does to limit the risk:

- API data is always rendered with Vue's escaped text interpolation. There is no `v-html` anywhere.
- Tokens are short-lived (60 minutes by default), and logging out revokes the token on the server.
- The token is only sent in the `Authorization` header, never in URLs or cookies.

What a production deployment should add:

- HTTPS everywhere and a strict Content-Security-Policy that blocks inline and third-party scripts.
- Regular dependency audits.
- For stronger protection, move the token into an `HttpOnly`, `Secure`, `SameSite` cookie issued by the API, which page scripts cannot read. That requires CSRF protection and a backend change.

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
  main.js                 creates the app, registers the router and the 401 handler
  router/index.js         routes and the authentication guard
  services/
    api.js                the Axios instance and its interceptors
    tokenStore.js         token in memory + localStorage
    auth.js, products.js, categories.js   one function per API endpoint
  composables/
    useAuth.js            session state: login, logout, fetchMe
    useFlash.js           success/error messages that survive a redirect
    usePaginatedList.js   loads a page of results and keeps ?page= in the URL
  layouts/AppLayout.vue   sidebar, top bar with the user's name and Log out
  views/                  Login, Dashboard, NotFound, products/*, categories/*
  components/             ProductForm, CategoryForm, ConfirmDialog, PaginationNav,
                          FormField, BaseAlert, FlashMessage, EmptyState,
                          LoadingSpinner, IconSpinner, PageHeader
  utils/                  errors (API messages, 422 fields), format (prices),
                          jwt (exp check), redirect (safe redirects), validation
```

## Verification

- `npm run build` completes without errors or warnings.
- The full flow was exercised in Microsoft Edge with a Playwright script against the real API and a MySQL database. It covered sign-in, dashboard totals, the product list with category names and pagination, validation messages, creating, editing and deleting a product (with the confirmation dialog), the not-found page, creating a category (with a duplicate name rejected by the API), editing it, the 409 message for a category that still has products, deleting an empty category, the mobile menu, logout, and that every protected API call carried the Bearer token. A separate check confirmed that a token revoked by logout sends the user to the login page with the "session expired" notice.

## AI usage

AI assistance is disclosed in [AI_USAGE.md](AI_USAGE.md).
