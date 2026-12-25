import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { updateFlashOnRouteChange } from '@/composables/useFlash'

const APP_NAME = 'ViserX Admin'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guestOnly: true, title: 'Sign in' },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: { name: 'dashboard' } },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: 'Dashboard' },
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('@/views/products/ProductListView.vue'),
        meta: { title: 'Products' },
      },
      {
        path: 'products/create',
        name: 'products.create',
        component: () => import('@/views/products/ProductCreateView.vue'),
        meta: { title: 'Add product' },
      },
      {
        path: 'products/:id(\\d+)/edit',
        name: 'products.edit',
        component: () => import('@/views/products/ProductEditView.vue'),
        props: true,
        meta: { title: 'Edit product' },
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('@/views/categories/CategoryListView.vue'),
        meta: { title: 'Categories' },
      },
      {
        path: 'categories/create',
        name: 'categories.create',
        component: () => import('@/views/categories/CategoryCreateView.vue'),
        meta: { title: 'Add category' },
      },
      {
        path: 'categories/:id(\\d+)/edit',
        name: 'categories.edit',
        component: () => import('@/views/categories/CategoryEditView.vue'),
        props: true,
        meta: { title: 'Edit category' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

let sessionRestoreAttempted = false

router.beforeEach(async (to) => {
  const auth = useAuth()
  let refreshedInThisNavigation = false

  // The access token lives in memory only, so a page load starts without one. The first
  // navigation restores the session from the HttpOnly refresh-token cookie, if there is one.
  if (!sessionRestoreAttempted) {
    sessionRestoreAttempted = true
    if (!auth.isAuthenticated()) {
      refreshedInThisNavigation = true
      await auth.refresh()
    }
  }

  if (to.matched.some((record) => record.meta.requiresAuth) && !auth.isAuthenticated()) {
    // The token expired while the app was open: renew it once before giving up.
    const hadSession = auth.hasToken()
    const renewed = !refreshedInThisNavigation && (await auth.refresh())

    if (!renewed) {
      return {
        name: 'login',
        query: { redirect: to.fullPath, ...(hadSession ? { expired: '1' } : {}) },
      }
    }
  }

  if (to.meta.guestOnly && auth.isAuthenticated()) {
    return { name: 'dashboard' }
  }

  return true
})

router.afterEach((to, from) => {
  updateFlashOnRouteChange(to, from)
  document.title = to.meta.title ? `${to.meta.title} · ${APP_NAME}` : APP_NAME
})

export default router
