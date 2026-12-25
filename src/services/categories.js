import api from './api'

const categoryPath = (id) => `/categories/${encodeURIComponent(id)}`

export const categoriesApi = {
  /** Paginated list: resolves to `{ data, links, meta }`. */
  async list(params = {}) {
    const { data } = await api.get('/categories', { params })
    return data
  },

  /** Every category ordered by name, not paginated (used for dropdowns). */
  async all() {
    const { data } = await api.get('/categories', { params: { all: 1 } })
    return data.data
  },

  /** Single category object (the `data` member of the response). */
  async get(id) {
    const { data } = await api.get(categoryPath(id))
    return data.data
  },

  /** Resolves to `{ message, data }`. */
  async create(payload) {
    const { data } = await api.post('/categories', payload)
    return data
  },

  /** Full update (PUT). Resolves to `{ message, data }`. */
  async update(id, payload) {
    const { data } = await api.put(categoryPath(id), payload)
    return data
  },

  /** Resolves once the API answers 204 No Content; rejects with 409 if the category has products. */
  async remove(id) {
    await api.delete(categoryPath(id))
  },
}
