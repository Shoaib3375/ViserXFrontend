<script setup>
import { computed } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
})

const hintId = computed(() => (props.hint ? `${props.id}-hint` : undefined))
const errorId = computed(() => (props.error ? `${props.id}-error` : undefined))

// Bound onto the control in the slot: <input v-bind="field" />
const field = computed(() => ({
  id: props.id,
  'aria-invalid': props.error ? 'true' : undefined,
  'aria-describedby': [hintId.value, errorId.value].filter(Boolean).join(' ') || undefined,
}))
</script>

<template>
  <div>
    <label :for="id" class="block text-sm font-medium text-slate-700">
      {{ label }}
      <span v-if="required" class="text-red-600" aria-hidden="true">*</span>
    </label>
    <div class="mt-1.5">
      <slot :field="field" />
    </div>
    <p v-if="hint" :id="hintId" class="mt-1.5 text-xs text-slate-500">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="mt-1.5 text-sm text-red-600">{{ error }}</p>
  </div>
</template>
