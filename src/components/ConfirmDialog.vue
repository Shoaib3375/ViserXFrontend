<script setup>
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import IconSpinner from './IconSpinner.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Delete' },
  cancelLabel: { type: String, default: 'Cancel' },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'cancel'])

const panel = ref(null)
const titleId = useId()
const messageId = useId()
let previouslyFocused = null

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusableElements() {
  return panel.value ? Array.from(panel.value.querySelectorAll(FOCUSABLE)) : []
}

function cancel() {
  if (!props.busy) emit('cancel')
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    cancel()
    return
  }

  // Keep keyboard focus inside the dialog while it is open.
  if (event.key === 'Tab') {
    const elements = focusableElements()
    if (elements.length === 0) {
      event.preventDefault()
      return
    }
    const first = elements[0]
    const last = elements[elements.length - 1]
    const active = document.activeElement

    if (!panel.value.contains(active)) {
      event.preventDefault()
      first.focus()
    } else if (event.shiftKey && active === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

function deactivate() {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      previouslyFocused = document.activeElement
      document.addEventListener('keydown', onKeydown)
      document.body.style.overflow = 'hidden'
      await nextTick()
      focusableElements()[0]?.focus()
    } else {
      deactivate()
      if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
        previouslyFocused.focus()
      }
      previouslyFocused = null
    }
  },
)

onBeforeUnmount(deactivate)
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/50" aria-hidden="true" @click="cancel"></div>
      <div
        ref="panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="message ? messageId : undefined"
        class="relative w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
      >
        <h2 :id="titleId" class="text-lg font-semibold text-slate-900">{{ title }}</h2>
        <p v-if="message" :id="messageId" class="mt-2 text-sm text-slate-600">{{ message }}</p>
        <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" class="btn btn-secondary" :disabled="busy" @click="cancel">
            {{ cancelLabel }}
          </button>
          <button type="button" class="btn btn-danger" :disabled="busy" @click="emit('confirm')">
            <IconSpinner v-if="busy" />
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
