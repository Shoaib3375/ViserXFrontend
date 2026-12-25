<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import PageHeader from '@/components/PageHeader.vue'
import PaginationNav from '@/components/PaginationNav.vue'
import { useFlash } from '@/composables/useFlash'
import { usePaginatedList } from '@/composables/usePaginatedList'
import { categoriesApi } from '@/services/categories'
import { getErrorMessage } from '@/utils/errors'
import { truncate } from '@/utils/format'

const { items: categories, meta, loading, error, load, goToPage } = usePaginatedList(
  (page) => categoriesApi.list({ page }),
  { errorMessage: 'Unable to load categories.' },
)
const { flashNow } = useFlash()

const pendingDelete = ref(null)
const deleting = ref(false)

const deleteMessage = computed(() => {
  const category = pendingDelete.value
  if (!category) return ''
  if (category.products_count > 0) {
    const products = category.products_count === 1 ? '1 product' : `${category.products_count} products`
    return `"${category.name}" still has ${products}. The server will refuse to delete it until they are moved or deleted.`
  }
  return `"${category.name}" will be permanently deleted. This cannot be undone.`
})

async function confirmDelete() {
  const category = pendingDelete.value
  deleting.value = true
  try {
    await categoriesApi.remove(category.id)
    flashNow(`Category "${category.name}" was deleted.`)
    await load()
  } catch (err) {
    // A 409 Conflict carries the API's explanation (the category still has products).
    flashNow(getErrorMessage(err, 'Unable to delete the category.'), 'error')
  } finally {
    deleting.value = false
    pendingDelete.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader title="Categories" description="Group products into categories.">
      <template #actions>
        <RouterLink :to="{ name: 'categories.create' }" class="btn btn-primary">Add category</RouterLink>
      </template>
    </PageHeader>

    <div class="card overflow-hidden">
      <LoadingSpinner v-if="loading" label="Loading categories…" />

      <div v-else-if="error" class="p-6">
        <BaseAlert type="error">
          {{ error }}
          <button type="button" class="link ml-1" @click="load">Try again</button>
        </BaseAlert>
      </div>

      <EmptyState
        v-else-if="categories.length === 0"
        title="No categories yet"
        description="Create a category before adding products."
      >
        <RouterLink :to="{ name: 'categories.create' }" class="btn btn-primary">Add category</RouterLink>
      </EmptyState>

      <template v-else>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-slate-200 text-sm">
            <caption class="sr-only">
              Categories
            </caption>
            <thead class="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase">
              <tr>
                <th scope="col" class="px-4 py-3 sm:px-6">Name</th>
                <th scope="col" class="px-4 py-3">Description</th>
                <th scope="col" class="px-4 py-3 text-right">Products</th>
                <th scope="col" class="px-4 py-3 text-right sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 bg-white">
              <tr v-for="category in categories" :key="category.id" class="align-top hover:bg-slate-50">
                <td class="px-4 py-4 font-medium whitespace-nowrap text-slate-900 sm:px-6">{{ category.name }}</td>
                <td class="max-w-md px-4 py-4 text-slate-600" :title="category.description || undefined">
                  <span v-if="category.description">{{ truncate(category.description, 100) }}</span>
                  <span v-else class="text-slate-400">No description</span>
                </td>
                <td class="px-4 py-4 text-right text-slate-900 tabular-nums">{{ category.products_count }}</td>
                <td class="px-4 py-4 text-right whitespace-nowrap sm:px-6">
                  <div class="flex justify-end gap-2">
                    <RouterLink
                      :to="{ name: 'categories.edit', params: { id: category.id } }"
                      class="btn btn-secondary btn-sm"
                    >
                      Edit<span class="sr-only"> {{ category.name }}</span>
                    </RouterLink>
                    <button type="button" class="btn btn-danger btn-sm" @click="pendingDelete = category">
                      Delete<span class="sr-only"> {{ category.name }}</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PaginationNav v-if="meta" :meta="meta" label="Categories pagination" @change="goToPage" />
      </template>
    </div>

    <ConfirmDialog
      :open="pendingDelete !== null"
      title="Delete category?"
      :message="deleteMessage"
      confirm-label="Delete"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
