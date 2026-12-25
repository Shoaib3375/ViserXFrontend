import { readonly, ref } from 'vue'
import { authApi } from '@/services/auth'
import { accessToken, clearAccessToken, setAccessToken } from '@/services/tokenStore'
import { isTokenExpired } from '@/utils/jwt'

// Module-level state: every component that calls useAuth() shares one session.
const user = ref(null)

function hasToken() {
  return Boolean(accessToken.value)
}

/**
 * A token exists and its `exp` claim has not passed. This is a function, not a
 * computed, because the current time is not reactive and a cached value would go stale.
 */
function isAuthenticated() {
  return hasToken() && !isTokenExpired(accessToken.value)
}

function clearSession() {
  clearAccessToken()
  user.value = null
}

async function login(credentials) {
  const body = await authApi.login(credentials)
  const session = body?.data
  if (!session?.access_token) {
    throw new Error('The login response did not contain an access token.')
  }
  setAccessToken(session.access_token)
  user.value = session.user ?? null
  return body
}

/** Invalidates the token on the server, then always clears the local session. */
async function logout() {
  try {
    if (hasToken()) {
      await authApi.logout()
    }
  } catch {
    // Expired token or unreachable API: the local session is cleared regardless.
  } finally {
    clearSession()
  }
}

async function fetchMe() {
  const body = await authApi.me()
  user.value = body?.data ?? null
  return user.value
}

export function useAuth() {
  return {
    token: readonly(accessToken),
    user: readonly(user),
    hasToken,
    isAuthenticated,
    login,
    logout,
    fetchMe,
    clearSession,
  }
}
