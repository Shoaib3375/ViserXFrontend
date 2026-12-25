import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

/**
 * Adds a Content-Security-Policy <meta> tag to production builds. Scripts, styles, images
 * and API calls may only come from the app's own origin (plus the API's origin when
 * VITE_API_BASE_URL is an absolute URL), so an injected script cannot load code from
 * elsewhere or send data to another server. The dev server is left alone, because hot
 * module replacement needs a WebSocket and injected scripts.
 */
function contentSecurityPolicy(apiBaseUrl) {
  const connectSources = ["'self'"]
  if (/^https?:\/\//i.test(apiBaseUrl ?? '')) {
    connectSources.push(new URL(apiBaseUrl).origin)
  }

  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src ${connectSources.join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  return {
    name: 'viserx:content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // The dev and preview servers forward /api to Laravel, so the browser talks to a single
  // origin: the HttpOnly refresh-token cookie is first-party and CORS is not involved.
  const proxy = {
    '/api': {
      target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000',
    },
  }

  return {
    plugins: [vue(), tailwindcss(), contentSecurityPolicy(env.VITE_API_BASE_URL)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    // Fixed ports instead of silently moving to the next free one.
    server: {
      port: 5173,
      strictPort: true,
      proxy,
    },
    preview: {
      port: 4173,
      strictPort: true,
      proxy,
    },
  }
})
