import api from './api'

// These endpoints set, use or delete the HttpOnly refresh-token cookie, so they send
// credentials. The cookie is attached by the browser; scripts never see its value.
const withCookie = { withCredentials: true }

// Each function resolves to the JSON body of the response.
export const authApi = {
  async login(credentials) {
    const { data } = await api.post('/login', credentials, withCookie)
    return data
  },

  /** Exchanges the refresh-token cookie for a new access token (and a new cookie). */
  async refresh() {
    const { data } = await api.post('/refresh', null, withCookie)
    return data
  },

  async logout() {
    const { data } = await api.post('/logout', null, withCookie)
    return data
  },

  async me() {
    const { data } = await api.get('/me')
    return data
  },
}
