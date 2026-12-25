import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { useAuth } from './composables/useAuth'
import { setUnauthorizedHandler } from './services/api'
import './style.css'

// Any 401 from the API means the token expired or was invalidated: end the
// session and send the user to the login page, remembering where they were.
setUnauthorizedHandler(() => {
  useAuth().clearSession()

  const current = router.currentRoute.value
  if (current.name !== 'login') {
    router.replace({ name: 'login', query: { redirect: current.fullPath, expired: '1' } })
  }
})

createApp(App).use(router).mount('#app')
