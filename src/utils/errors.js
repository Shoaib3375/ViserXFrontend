export const NETWORK_ERROR_MESSAGE =
  "Can't reach the server. Check your connection and that the API is running, then try again."

const SERVER_ERROR_MESSAGE = 'The server ran into a problem. Please try again later.'

export function getErrorStatus(error) {
  return error?.response?.status ?? null
}

/** Axios error without a response: offline, DNS failure, CORS rejection or timeout. */
export function isNetworkError(error) {
  return Boolean(error?.isAxiosError) && !error.response
}

/** Human-readable message for any error thrown by the API client. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (isNetworkError(error)) return NETWORK_ERROR_MESSAGE

  const status = getErrorStatus(error)
  if (status === null) return fallback
  if (status >= 500) return SERVER_ERROR_MESSAGE

  const apiMessage = error.response.data?.message
  if (typeof apiMessage === 'string' && apiMessage.trim() !== '') return apiMessage
  return fallback
}

/**
 * Laravel 422 body `{ message, errors: { field: [messages] } }` mapped to
 * `{ field: firstMessage }`. Returns null for any other error.
 */
export function getValidationErrors(error) {
  if (getErrorStatus(error) !== 422) return null

  const errors = error.response.data?.errors
  if (!errors || typeof errors !== 'object') return {}

  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [
      field,
      Array.isArray(messages) ? String(messages[0] ?? '') : String(messages),
    ]),
  )
}
