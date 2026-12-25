import api from './api'

// Each function resolves to the JSON body of the response.

export const authApi = {
  async login(credentials) {
    const { data } = await api.post('/login', credentials)
    return data
  },

  async logout() {
    const { data } = await api.post('/logout')
    return data
  },

  async me() {
    const { data } = await api.get('/me')
    return data
  },
}
