<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import BaseAlert from './BaseAlert.vue'
import FormField from './FormField.vue'
import IconSpinner from './IconSpinner.vue'
import { categoriesApi } from '@/services/categories'
import { getErrorMessage } from '@/utils/errors'
import { validateProduct } from '@/utils/validation'

const props = defineProps({
  // Existing product when editing; omitted when creating.
  product: { type: Object, default: null },
  submitLabel: { type: String, default: 'Save' },
  submitting: { type: Boolean, default: false },
  // Field errors returned by the API (HTTP 422), as { field: message }.
  serverErrors: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['submit', 'cancel'])

const form = reactive({
  name: props.product?.name ?? '',
  description: props.product?.description ?? '',
  price: props.product?.price ?? '',
  category_id: props.product?.category_id ? String(props.product.category_id) : '',
})

const clientErrors = ref({})
const errors = computed(() => ({ ...props.serverErrors, ...clientErrors.value }))

const categories = ref([])
const categoriesLoading = ref(true)
const categoriesError = ref('')

async function loadCategories() {
  categoriesLoading.value = true
  categoriesError.value = ''
  try {
    categories.value = await categoriesApi.all()
  } catch (error) {
    categoriesError.value = getErrorMessage(error, 'Unable to load categories.')
  } finally {
    categoriesLoading.value = false
  }
}

onMounted(loadCategories)

function submit() {
  clientErrors.value = validateProduct(form)
  if (Object.keys(clientErrors.value).length > 0) return

  emit('submit', {
    name: form.name.trim(),
    description: form.description.trim() === '' ? null : form.description.trim(),
    price: String(form.price).trim(),
    category_id: Number(form.category_id),
  })
}
</script>

<template>
  <form class="card space-y-6 p-6" novalidate @submit.prevent="submit">
    <FormField id="product-name" v-slot="{ field }" label="Name" :error="errors.name" required>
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
      id="product-description"
      v-slot="{ field }"
      label="Description"
      hint="Optional. Up to 2,000 characters."
      :error="errors.description"
    >
      <textarea
        v-bind="field"
        v-model="form.description"
        name="description"
        rows="4"
        maxlength="2000"
        class="form-input"
        :disabled="submitting"
      ></textarea>
    </FormField>

    <div class="grid gap-6 sm:grid-cols-2">
      <FormField
        id="product-price"
        v-slot="{ field }"
        label="Price"
        hint="Up to 2 decimal places, for example 1499.99."
        :error="errors.price"
        required
      >
        <input
          v-bind="field"
          v-model="form.price"
          type="text"
          inputmode="decimal"
          name="price"
          autocomplete="off"
          class="form-input tabular-nums"
          :disabled="submitting"
        />
      </FormField>

      <FormField id="product-category" v-slot="{ field }" label="Category" :error="errors.category_id" required>
        <select
          v-bind="field"
          v-model="form.category_id"
          name="category_id"
          class="form-input"
          :disabled="submitting || categoriesLoading"
        >
          <option value="" disabled>{{ categoriesLoading ? 'Loading categories…' : 'Select a category' }}</option>
          <option v-for="category in categories" :key="category.id" :value="String(category.id)">
            {{ category.name }}
          </option>
        </select>
      </FormField>
    </div>

    <BaseAlert v-if="categoriesError" type="error">
      {{ categoriesError }}
      <button type="button" class="link ml-1" @click="loadCategories">Try again</button>
    </BaseAlert>
    <BaseAlert v-else-if="!categoriesLoading && categories.length === 0" type="warning">
      There are no categories yet. Create a category first, then add the product.
    </BaseAlert>

    <div class="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
      <button type="button" class="btn btn-secondary" :disabled="submitting" @click="emit('cancel')">Cancel</button>
      <button type="submit" class="btn btn-primary" :disabled="submitting || categoriesLoading">
        <IconSpinner v-if="submitting" />
        {{ submitting ? 'Saving…' : submitLabel }}
      </button>
    </div>
  </form>
</template>
