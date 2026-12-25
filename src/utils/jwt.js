/**
 * Reads the payload of a JWT WITHOUT verifying its signature. The result is only used
 * to notice an expired token early; the API stays the authority on token validity.
 */
export function decodeJwtPayload(token) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    const payload = JSON.parse(new TextDecoder().decode(bytes))
    return payload !== null && typeof payload === 'object' ? payload : null
  } catch {
    return null
  }
}

/** True when the token is malformed or its `exp` claim (seconds since epoch) has passed. */
export function isTokenExpired(token, now = Date.now()) {
  const payload = decodeJwtPayload(token)
  if (!payload) return true
  if (typeof payload.exp !== 'number') return false
  return payload.exp * 1000 <= now
}
