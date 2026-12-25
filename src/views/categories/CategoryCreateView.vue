<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import CategoryForm from '@/components/CategoryForm.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useFlash } from '@/composables/useFlash'
import { categoriesApi } from '@/services/categories'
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
    const body = await categoriesApi.create(payload)
    flashOnNextPage(`Category "${body.data.name}" was created.`)
    await router.push({ name: 'categories' })
  } catch (error) {
    const fieldErrors = getValidationErrors(error)
    if (fieldErrors) {
      serverErrors.value = fieldErrors
      formError.value = 'Please correct the highlighted fields.'
    } else {
      formError.value = getErrorMessage(error, 'Unable to create the category.')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader title="Add category">
      <template #actions>
        <RouterLink :to="{ name: 'categories' }" class="link text-sm">Back to categories</RouterLink>
      </template>
    </PageHeader>

    <BaseAlert v-if="formError" type="error" class="mb-6">{{ formError }}</BaseAlert>

    <CategoryForm
      submit-label="Create category"
      :submitting="submitting"
      :server-errors="serverErrors"
      @submit="create"
      @cancel="router.push({ name: 'categories' })"
    />
  </div>
</template>
