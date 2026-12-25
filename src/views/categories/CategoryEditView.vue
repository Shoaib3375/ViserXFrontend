<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import CategoryForm from '@/components/CategoryForm.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useFlash } from '@/composables/useFlash'
import { categoriesApi } from '@/services/categories'
import { getErrorMessage, getErrorStatus, getValidationErrors } from '@/utils/errors'

const props = defineProps({
  id: { type: String, required: true },
})

const router = useRouter()
const { flashOnNextPage } = useFlash()

const category = ref(null)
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
    category.value = await categoriesApi.get(props.id)
  } catch (error) {
    if (getErrorStatus(error) === 404) notFound.value = true
    else loadError.value = getErrorMessage(error, 'Unable to load the category.')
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
    const body = await categoriesApi.update(props.id, payload)
    flashOnNextPage(`Category "${body.data.name}" was updated.`)
    await router.push({ name: 'categories' })
  } catch (error) {
    const fieldErrors = getValidationErrors(error)
    if (fieldErrors) {
      serverErrors.value = fieldErrors
      formError.value = 'Please correct the highlighted fields.'
    } else if (getErrorStatus(error) === 404) {
      notFound.value = true
    } else {
      formError.value = getErrorMessage(error, 'Unable to update the category.')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader title="Edit category" :description="category ? `Editing “${category.name}”.` : ''">
      <template #actions>
        <RouterLink :to="{ name: 'categories' }" class="link text-sm">Back to categories</RouterLink>
      </template>
    </PageHeader>

    <div v-if="loading" class="card">
      <LoadingSpinner label="Loading category…" />
    </div>

    <div v-else-if="notFound" class="card">
      <EmptyState title="Category not found" description="It may have been deleted.">
        <RouterLink :to="{ name: 'categories' }" class="btn btn-primary">Back to categories</RouterLink>
      </EmptyState>
    </div>

    <BaseAlert v-else-if="loadError" type="error">
      {{ loadError }}
      <button type="button" class="link ml-1" @click="load">Try again</button>
    </BaseAlert>

    <template v-else-if="category">
      <BaseAlert v-if="formError" type="error" class="mb-6">{{ formError }}</BaseAlert>
      <CategoryForm
        :category="category"
        submit-label="Save changes"
        :submitting="submitting"
        :server-errors="serverErrors"
        @submit="update"
        @cancel="router.push({ name: 'categories' })"
      />
    </template>
  </div>
</template>
