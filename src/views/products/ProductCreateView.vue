<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import PageHeader from '@/components/PageHeader.vue'
import ProductForm from '@/components/ProductForm.vue'
import { useFlash } from '@/composables/useFlash'
import { productsApi } from '@/services/products'
import { getErrorMessage, getValidationErrors } from '@/utils/errors'

const router = useRouter()
const { flashOnNextPage } = useFlash()

const submitting = ref(false)
const serverErrors = ref({})
const formError = ref('')

async function create(payload) {
  submitting.value = true
  serverErrors.value = {}
  formError.value = ''
  try {
    const body = await productsApi.create(payload)
    flashOnNextPage(`Product "${body.data.name}" was created.`)
    await router.push({ name: 'products' })
  } catch (error) {
    const fieldErrors = getValidationErrors(error)
    if (fieldErrors) {
      serverErrors.value = fieldErrors
      formError.value = 'Please correct the highlighted fields.'
    } else {
      formError.value = getErrorMessage(error, 'Unable to create the product.')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader title="Add product" description="New products are emailed to the catalog team in the background.">
      <template #actions>
        <RouterLink :to="{ name: 'products' }" class="link text-sm">Back to products</RouterLink>
      </template>
    </PageHeader>

    <BaseAlert v-if="formError" type="error" class="mb-6">{{ formError }}</BaseAlert>

    <ProductForm
      submit-label="Create product"
      :submitting="submitting"
      :server-errors="serverErrors"
      @submit="create"
      @cancel="router.push({ name: 'products' })"
    />
  </div>
</template>
