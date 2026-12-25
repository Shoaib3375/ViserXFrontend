<script setup>
import { RouterLink } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const { isAuthenticated } = useAuth()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-12">
    <div class="text-center">
      <p class="text-sm font-semibold text-indigo-600">404</p>
      <h1 class="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p class="mt-2 text-sm text-slate-500">The page you are looking for does not exist.</p>
      <RouterLink
        :to="isAuthenticated() ? { name: 'dashboard' } : { name: 'login' }"
        class="btn btn-primary mt-6"
      >
        {{ isAuthenticated() ? 'Back to dashboard' : 'Go to sign in' }}
      </RouterLink>
    </div>
  </div>
</template>
