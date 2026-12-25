import { readonly, ref } from 'vue'
import { authApi } from '@/services/auth'
import { accessToken, clearAccessToken, setAccessToken } from '@/services/tokenStore'
import { isTokenExpired } from '@/utils/jwt'

// Module-level state: every component that calls useAuth() shares one session.
const user = ref(null)
let refreshInFlight = null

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

function startSession(body) {
  const session = body?.data
  if (!session?.access_token) {
    throw new Error('The response did not contain an access token.')
  }
  setAccessToken(session.access_token)
  user.value = session.user ?? null
}

function clearSession() {
  clearAccessToken()
  user.value = null
}

async function login(credentials) {
  const body = await authApi.login(credentials)
  startSession(body)
  return body
}

// Each refresh token works only once, so refreshes must never overlap: within a tab,
// callers share one request; across tabs, the Web Locks API runs them one after another
// (the next tab then sends the cookie the previous refresh just replaced).
function runExclusively(task) {
  return globalThis.navigator?.locks?.request
    ? globalThis.navigator.locks.request('viserx-auth-refresh', task)
    : task()
}

/**
 * Exchanges the HttpOnly refresh-token cookie for a new access token. Resolves to the
 * token, or to null when there is no valid refresh token (the session is over).
 */
function refresh() {
  if (!refreshInFlight) {
    refreshInFlight = runExclusively(async () => {
      try {
        startSession(await authApi.refresh())
        return accessToken.value
      } catch {
        clearSession()
        return null
      }
    }).finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

/** Invalidates both tokens on the server, then always clears the local session. */
async function logout() {
  try {
    // The server revokes the refresh token only for an authenticated request, so an
    // expired access token is renewed first.
    if (!isAuthenticated()) {
      await refresh()
    }
    if (hasToken()) {
      await authApi.logout()
    }
  } catch {
    // Unreachable API: the local session is cleared regardless.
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
    refresh,
    fetchMe,
    clearSession,
  }
}
