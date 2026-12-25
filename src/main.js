import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { useAuth } from './composables/useAuth'
import { setSessionHandlers } from './services/api'
import './style.css'

const auth = useAuth()

setSessionHandlers({
  // A 401 first tries to renew the access token with the refresh-token cookie.
  refresh: () => auth.refresh(),

  // No valid refresh token either: end the session and send the user to the login
  // page, remembering where they were.
  unauthorized: () => {
    auth.clearSession()

    const current = router.currentRoute.value
    if (current.name !== 'login') {
      router.replace({ name: 'login', query: { redirect: current.fullPath, expired: '1' } })
    }
  },
})

createApp(App).use(router).mount('#app')
