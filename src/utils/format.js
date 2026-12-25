const EMPTY = '—'

/**
 * Formats an API price ("85000.00") as "85,000.00". Works on the decimal string
 * directly so large values are never rounded through floating point.
 */
export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return EMPTY

  const text = typeof value === 'number' ? value.toFixed(2) : String(value).trim()
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text)
  if (!match) return text

  const [, sign, integerPart, fraction = ''] = match
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${sign}${grouped}.${(fraction + '00').slice(0, 2)}`
}

/** Shortens text to `max` characters, ending with an ellipsis when cut. */
export function truncate(text, max = 60) {
  if (!text) return ''
  const value = String(text)
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value
}

/** Locale date and time for an ISO 8601 timestamp. */
export function formatDateTime(value) {
  if (!value) return EMPTY
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return EMPTY
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}
