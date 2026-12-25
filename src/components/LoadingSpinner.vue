<script setup>
import IconSpinner from './IconSpinner.vue'

defineProps({
  label: { type: String, default: 'Loading…' },
})
</script>

<template>
  <div role="status" class="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
    <IconSpinner class="text-indigo-600" />
    <span>{{ label }}</span>
  </div>
</template>
