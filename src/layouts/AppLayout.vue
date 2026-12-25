<script setup>
import { onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import FlashMessage from '@/components/FlashMessage.vue'
import { useAuth } from '@/composables/useAuth'

// Heroicons (outline, 24px) path data.
const navigation = [
  {
    label: 'Dashboard',
    to: { name: 'dashboard' },
    path: '/dashboard',
    icon: 'm2.25 12 8.954-8.955a1.126 1.126 0 0 1 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  },
  {
    label: 'Products',
    to: { name: 'products' },
    path: '/products',
    icon: 'm21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9',
  },
  {
    label: 'Categories',
    to: { name: 'categories' },
    path: '/categories',
    icon: 'M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z M6 6h.008v.008H6V6Z',
  },
]

const route = useRoute()
const router = useRouter()
const { user, logout, fetchMe } = useAuth()

const menuOpen = ref(false)
const loggingOut = ref(false)

function isActive(item) {
  return route.path === item.path || route.path.startsWith(`${item.path}/`)
}

function linkClasses(item) {
  return [
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive(item) ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  ]
}

// Close the mobile menu after navigating.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

onMounted(async () => {
  // After a page reload only the token is known; fetch the user's name.
  if (!user.value) {
    try {
      await fetchMe()
    } catch {
      // A 401 is handled globally (redirect to login). Other errors only hide the name.
    }
  }
})

async function handleLogout() {
  loggingOut.value = true
  try {
    await logout()
  } finally {
    loggingOut.value = false
  }
  await router.replace({ name: 'login' })
}
</script>

<template>
  <div class="min-h-screen">
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <div class="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
        <span
          class="inline-flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white"
          aria-hidden="true"
          >VX</span
        >
        <span class="text-base font-semibold text-slate-900">ViserX Admin</span>
      </div>
      <nav aria-label="Main" class="flex-1 space-y-1 p-4">
        <RouterLink v-for="item in navigation" :key="item.label" :to="item.to" :class="linkClasses(item)">
          <svg class="size-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" />
          </svg>
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>

    <div class="lg:pl-64">
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div class="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            class="-ml-1 rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 lg:hidden"
            :aria-expanded="menuOpen ? 'true' : 'false'"
            aria-controls="mobile-navigation"
            @click="menuOpen = !menuOpen"
          >
            <span class="sr-only">{{ menuOpen ? 'Close menu' : 'Open menu' }}</span>
            <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
              <path
                v-if="menuOpen"
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
              <path v-else stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <span class="text-base font-semibold text-slate-900 lg:hidden">ViserX Admin</span>

          <div class="ml-auto flex items-center gap-4">
            <p v-if="user" class="hidden text-sm text-slate-600 sm:block">
              Signed in as <span class="font-medium text-slate-900">{{ user.name }}</span>
            </p>
            <button type="button" class="btn btn-secondary btn-sm" :disabled="loggingOut" @click="handleLogout">
              {{ loggingOut ? 'Logging out…' : 'Log out' }}
            </button>
          </div>
        </div>

        <nav
          v-if="menuOpen"
          id="mobile-navigation"
          aria-label="Main"
          class="space-y-1 border-t border-slate-200 px-4 py-3 lg:hidden"
        >
          <RouterLink v-for="item in navigation" :key="item.label" :to="item.to" :class="linkClasses(item)">
            <svg class="size-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" />
            </svg>
            {{ item.label }}
          </RouterLink>
        </nav>
      </header>

      <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <FlashMessage />
        <RouterView />
      </main>
    </div>
  </div>
</template>
