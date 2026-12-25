import { ref } from 'vue'

// The access token (a JWT valid for 15 minutes) lives in memory only. It is not written to
// localStorage, sessionStorage or a readable cookie, so it disappears when the tab is closed
// or reloaded. The session survives a reload through the refresh-token cookie, which is
// HttpOnly: page scripts cannot read it at all. See README "Token storage".

/** Current access token, or null when signed out. */
export const accessToken = ref(null)

export function setAccessToken(token) {
  accessToken.value = token
}

export function clearAccessToken() {
  accessToken.value = null
}

// Earlier versions kept the token in localStorage; remove any copy left behind.
try {
  window.localStorage.removeItem('viserx_admin_access_token')
} catch {
  // Storage is disabled: nothing to remove.
}
