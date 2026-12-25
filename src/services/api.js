import axios from 'axios'
import { accessToken } from './tokenStore'

// "/api" goes through the dev/preview server proxy (see vite.config.js); in production the
// app and the API are served from the same origin.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
  timeout: 20000,
})

// A 401 from these endpoints means "wrong credentials" or "already signed out",
// not "the session expired", so they never trigger the global redirect.
const SESSION_EXEMPT_PATHS = ['/login', '/logout']

let unauthorizedHandler = null

/**
 * Registers the callback that runs when the API rejects the token (HTTP 401).
 * main.js connects it to the router, so this module never imports the router.
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

function isSessionExempt(config) {
  const url = (config?.url ?? '').split('?')[0].replace(/\/+$/, '')
  return SESSION_EXEMPT_PATHS.some((path) => url === path || url.endsWith(path))
}

api.interceptors.request.use((config) => {
  const token = accessToken.value
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler && !isSessionExempt(error.config)) {
      unauthorizedHandler(error)
    }
    return Promise.reject(error)
  },
)

export default api
