/**
 * Returns `value` when it is a safe in-app path to continue to after sign-in,
 * otherwise null. Rejects absolute and protocol-relative URLs (open redirects)
 * and the login page itself.
 */
export function safeRedirectPath(value) {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null
  if (/^\/login(?:[/?#]|$)/.test(value)) return null
  return value
}
