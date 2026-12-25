import { ref } from 'vue'

// The JWT access token lives in memory (a reactive ref) and is mirrored to localStorage
// so a page reload keeps the session. Any script running on this origin can read
// localStorage, so an XSS bug would expose the token. See README "Token storage".
const STORAGE_KEY = 'viserx_admin_access_token'

function readPersistedToken() {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be disabled by the browser; start without a session.
    return null
  }
}

/** Current access token, or null when signed out. */
export const accessToken = ref(readPersistedToken())

export function setAccessToken(token) {
  accessToken.value = token
  try {
    window.localStorage.setItem(STORAGE_KEY, token)
  } catch {
    // Storage is full or disabled: the session then lasts until the page reloads.
  }
}

export function clearAccessToken() {
  accessToken.value = null
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing was persisted if storage is unavailable.
  }
}
