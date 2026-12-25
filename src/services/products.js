import api from './api'

const productPath = (id) => `/products/${encodeURIComponent(id)}`

export const productsApi = {
  /** Paginated list: resolves to `{ data, links, meta }`. */
  async list(params = {}) {
    const { data } = await api.get('/products', { params })
    return data
  },

  /** Single product object (the `data` member of the response). */
  async get(id) {
    const { data } = await api.get(productPath(id))
    return data.data
  },

  /** Resolves to `{ message, data }`. */
  async create(payload) {
    const { data } = await api.post('/products', payload)
    return data
  },

  /** Full update (PUT). Resolves to `{ message, data }`. */
  async update(id, payload) {
    const { data } = await api.put(productPath(id), payload)
    return data
  },

  /** Resolves once the API answers 204 No Content. */
  async remove(id) {
    await api.delete(productPath(id))
  },
}
