<script setup>
import { computed, reactive, ref } from 'vue'
import FormField from './FormField.vue'
import IconSpinner from './IconSpinner.vue'
import { validateCategory } from '@/utils/validation'

const props = defineProps({
  // Existing category when editing; omitted when creating.
  category: { type: Object, default: null },
  submitLabel: { type: String, default: 'Save' },
  submitting: { type: Boolean, default: false },
  // Field errors returned by the API (HTTP 422), as { field: message }.
  serverErrors: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['submit', 'cancel'])

const form = reactive({
  name: props.category?.name ?? '',
  description: props.category?.description ?? '',
})

const clientErrors = ref({})
const errors = computed(() => ({ ...props.serverErrors, ...clientErrors.value }))

function submit() {
  clientErrors.value = validateCategory(form)
  if (Object.keys(clientErrors.value).length > 0) return

  emit('submit', {
    name: form.name.trim(),
    description: form.description.trim() === '' ? null : form.description.trim(),
  })
}
</script>

<template>
  <form class="card space-y-6 p-6" novalidate @submit.prevent="submit">
    <FormField id="category-name" v-slot="{ field }" label="Name" :error="errors.name" required>
      <input
        v-bind="field"
        v-model="form.name"
        type="text"
        name="name"
        maxlength="255"
        autocomplete="off"
        class="form-input"
        :disabled="submitting"
      />
    </FormField>

    <FormField
      id="category-description"
      v-slot="{ field }"
      label="Description"
      hint="Optional. Up to 1,000 characters."
      :error="errors.description"
    >
      <textarea
        v-bind="field"
        v-model="form.description"
        name="description"
        rows="3"
        maxlength="1000"
        class="form-input"
        :disabled="submitting"
      ></textarea>
    </FormField>

    <div class="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
      <button type="button" class="btn btn-secondary" :disabled="submitting" @click="emit('cancel')">Cancel</button>
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        <IconSpinner v-if="submitting" />
        {{ submitting ? 'Saving…' : submitLabel }}
      </button>
    </div>
  </form>
</template>
