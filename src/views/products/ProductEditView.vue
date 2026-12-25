<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import PageHeader from '@/components/PageHeader.vue'
import ProductForm from '@/components/ProductForm.vue'
import { useFlash } from '@/composables/useFlash'
import { productsApi } from '@/services/products'
import { getErrorMessage, getErrorStatus, getValidationErrors } from '@/utils/errors'

const props = defineProps({
  id: { type: String, required: true },
})

const router = useRouter()
const { flashOnNextPage } = useFlash()

const product = ref(null)
const loading = ref(true)
const notFound = ref(false)
const loadError = ref('')

const submitting = ref(false)
const serverErrors = ref({})
const formError = ref('')

async function load() {
  loading.value = true
  loadError.value = ''
  notFound.value = false
  try {
    product.value = await productsApi.get(props.id)
  } catch (error) {
    if (getErrorStatus(error) === 404) notFound.value = true
    else loadError.value = getErrorMessage(error, 'Unable to load the product.')
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function update(payload) {
  submitting.value = true
  serverErrors.value = {}
  formError.value = ''
  try {
    const body = await productsApi.update(props.id, payload)
    flashOnNextPage(`Product "${body.data.name}" was updated.`)
    await router.push({ name: 'products' })
  } catch (error) {
    const fieldErrors = getValidationErrors(error)
    if (fieldErrors) {
      serverErrors.value = fieldErrors
      formError.value = 'Please correct the highlighted fields.'
    } else if (getErrorStatus(error) === 404) {
      notFound.value = true
    } else {
      formError.value = getErrorMessage(error, 'Unable to update the product.')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader title="Edit product" :description="product ? `Editing “${product.name}”.` : ''">
      <template #actions>
        <RouterLink :to="{ name: 'products' }" class="link text-sm">Back to products</RouterLink>
      </template>
    </PageHeader>

    <div v-if="loading" class="card">
      <LoadingSpinner label="Loading product…" />
    </div>

    <div v-else-if="notFound" class="card">
      <EmptyState title="Product not found" description="It may have been deleted.">
        <RouterLink :to="{ name: 'products' }" class="btn btn-primary">Back to products</RouterLink>
      </EmptyState>
    </div>

    <BaseAlert v-else-if="loadError" type="error">
      {{ loadError }}
      <button type="button" class="link ml-1" @click="load">Try again</button>
    </BaseAlert>

    <template v-else-if="product">
      <BaseAlert v-if="formError" type="error" class="mb-6">{{ formError }}</BaseAlert>
      <ProductForm
        :product="product"
        submit-label="Save changes"
        :submitting="submitting"
        :server-errors="serverErrors"
        @submit="update"
        @cancel="router.push({ name: 'products' })"
      />
    </template>
  </div>
</template>
