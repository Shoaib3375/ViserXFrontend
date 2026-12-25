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

// A 401 from these endpoints is final: wrong credentials, or no valid refresh token.
const NO_REFRESH_PATHS = ['/login', '/register', '/refresh']

let refreshHandler = null
let unauthorizedHandler = null

/**
 * Connects the client to the session logic without importing it (avoids circular imports):
 * - refresh(): resolves to a new access token, or null when the session is over;
 * - unauthorized(): ends the session in the UI (main.js redirects to the login page).
 */
export function setSessionHandlers({ refresh, unauthorized }) {
  refreshHandler = refresh
  unauthorizedHandler = unauthorized
}

function pathOf(config) {
  return (config?.url ?? '').split('?')[0].replace(/\/+$/, '')
}

function isOneOf(config, paths) {
  const path = pathOf(config)
  return paths.some((candidate) => path === candidate || path.endsWith(candidate))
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
  async (error) => {
    const { config, response } = error

    if (response?.status !== 401 || !config || isOneOf(config, NO_REFRESH_PATHS)) {
      return Promise.reject(error)
    }

    // The access token expired or was revoked: get a new one once, then replay the request.
    if (!config.retriedAfterRefresh && refreshHandler) {
      const token = await refreshHandler()
      if (token) {
        config.retriedAfterRefresh = true
        config.headers.Authorization = `Bearer ${token}`
        return api.request(config)
      }
    }

    // Logging out clears the session itself, whatever the server answers.
    if (!isOneOf(config, ['/logout'])) {
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)

export default api
