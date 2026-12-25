// Client-side checks that mirror the API rules for fast feedback.
// The API still validates every request; its 422 errors are shown per field as well.

const PRICE_MAX = 9999999999.99

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim()
}

function isBlank(value) {
  return text(value) === ''
}

export function validatePrice(value) {
  const price = text(value)
  if (price === '') return 'The price field is required.'
  if (!/^-?\d+(\.\d+)?$/.test(price)) return 'The price must be a number, for example 1499.99.'
  if (price.startsWith('-')) return 'The price must be at least 0.'
  if (!/^\d+(\.\d{1,2})?$/.test(price)) return 'The price may have at most 2 decimal places.'
  if (Number(price) > PRICE_MAX) return 'The price may not be greater than 9,999,999,999.99.'
  return ''
}

/** Returns `{ field: message }` for every invalid field; an empty object means valid. */
export function validateProduct(form) {
  const errors = {}

  if (isBlank(form.name)) errors.name = 'The name field is required.'
  else if (text(form.name).length > 255) errors.name = 'The name may not be greater than 255 characters.'

  if (text(form.description).length > 2000) {
    errors.description = 'The description may not be greater than 2000 characters.'
  }

  const priceError = validatePrice(form.price)
  if (priceError) errors.price = priceError

  if (isBlank(form.category_id)) errors.category_id = 'Please select a category.'

  return errors
}

/** Returns `{ field: message }` for every invalid field; an empty object means valid. */
export function validateCategory(form) {
  const errors = {}

  if (isBlank(form.name)) errors.name = 'The name field is required.'
  else if (text(form.name).length > 255) errors.name = 'The name may not be greater than 255 characters.'

  if (text(form.description).length > 1000) {
    errors.description = 'The description may not be greater than 1000 characters.'
  }

  return errors
}

/** Very small email shape check; the API performs the real validation. */
export function validateLogin(form) {
  const errors = {}
  const email = text(form.email)

  if (email === '') errors.email = 'The email field is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.'

  if (!form.password) errors.password = 'The password field is required.'

  return errors
}
