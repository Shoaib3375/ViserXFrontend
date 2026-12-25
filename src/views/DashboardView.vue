<script setup>
import { useAuth } from '@/composables/useAuth'

const { user } = useAuth()
</script>

<template>
  <div>
    <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
    <p class="mt-1 text-sm text-slate-500">
      Welcome{{ user ? `, ${user.name}` : '' }}. You are signed in with a JWT access token.
    </p>
  </div>
</template>
