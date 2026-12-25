<script setup>
import { computed } from 'vue'

const props = defineProps({
  // Laravel pagination meta: { current_page, last_page, from, to, total }
  meta: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
  label: { type: String, default: 'Pagination' },
})

const emit = defineEmits(['change'])

const current = computed(() => Number(props.meta.current_page) || 1)
const last = computed(() => Math.max(1, Number(props.meta.last_page) || 1))

function go(page) {
  if (props.disabled || page < 1 || page > last.value || page === current.value) return
  emit('change', page)
}
</script>

<template>
  <nav
    :aria-label="label"
    class="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
  >
    <p class="text-sm text-slate-600">
      Showing <span class="font-medium text-slate-900">{{ meta.from ?? 0 }}</span>–<span
        class="font-medium text-slate-900"
        >{{ meta.to ?? 0 }}</span
      >
      of <span class="font-medium text-slate-900">{{ meta.total ?? 0 }}</span>
    </p>
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="disabled || current <= 1"
        @click="go(current - 1)"
      >
        Previous
      </button>
      <span class="text-sm text-slate-600" aria-live="polite">Page {{ current }} of {{ last }}</span>
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="disabled || current >= last"
        @click="go(current + 1)"
      >
        Next
      </button>
    </div>
  </nav>
</template>
