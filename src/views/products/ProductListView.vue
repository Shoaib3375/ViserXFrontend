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
import { productsApi } from '@/services/products'
import { getErrorMessage } from '@/utils/errors'
import { formatPrice, truncate } from '@/utils/format'

const { items: products, meta, loading, error, load, goToPage } = usePaginatedList(
  (page) => productsApi.list({ page }),
  { errorMessage: 'Unable to load products.' },
)
const { flashNow } = useFlash()

const pendingDelete = ref(null)
const deleting = ref(false)

const deleteMessage = computed(() =>
  pendingDelete.value ? `"${pendingDelete.value.name}" will be permanently deleted. This cannot be undone.` : '',
)

async function confirmDelete() {
  const product = pendingDelete.value
  deleting.value = true
  try {
    await productsApi.remove(product.id)
    flashNow(`Product "${product.name}" was deleted.`)
    await load()
  } catch (err) {
    flashNow(getErrorMessage(err, 'Unable to delete the product.'), 'error')
  } finally {
    deleting.value = false
    pendingDelete.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader title="Products" description="Every product with its category and price.">
      <template #actions>
        <RouterLink :to="{ name: 'products.create' }" class="btn btn-primary">Add product</RouterLink>
      </template>
    </PageHeader>

    <div class="card overflow-hidden">
      <LoadingSpinner v-if="loading" label="Loading products…" />

      <div v-else-if="error" class="p-6">
        <BaseAlert type="error">
          {{ error }}
          <button type="button" class="link ml-1" @click="load">Try again</button>
        </BaseAlert>
      </div>

      <EmptyState
        v-else-if="products.length === 0"
        title="No products yet"
        description="Add your first product to start building the catalog."
      >
        <RouterLink :to="{ name: 'products.create' }" class="btn btn-primary">Add product</RouterLink>
      </EmptyState>

      <template v-else>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-slate-200 text-sm">
            <caption class="sr-only">
              Products
            </caption>
            <thead class="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase">
              <tr>
                <th scope="col" class="px-4 py-3 sm:px-6">Name</th>
                <th scope="col" class="px-4 py-3">Description</th>
                <th scope="col" class="px-4 py-3 text-right">Price</th>
                <th scope="col" class="px-4 py-3">Category</th>
                <th scope="col" class="px-4 py-3 text-right sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 bg-white">
              <tr v-for="product in products" :key="product.id" class="align-top hover:bg-slate-50">
                <td class="px-4 py-4 font-medium text-slate-900 sm:px-6">{{ product.name }}</td>
                <td class="max-w-xs px-4 py-4 text-slate-600" :title="product.description || undefined">
                  <span v-if="product.description">{{ truncate(product.description, 80) }}</span>
                  <span v-else class="text-slate-400">No description</span>
                </td>
                <td class="px-4 py-4 text-right whitespace-nowrap text-slate-900 tabular-nums">
                  {{ formatPrice(product.price) }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <span
                    class="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                  >
                    {{ product.category?.name ?? 'No category' }}
                  </span>
                </td>
                <td class="px-4 py-4 text-right whitespace-nowrap sm:px-6">
                  <div class="flex justify-end gap-2">
                    <RouterLink
                      :to="{ name: 'products.edit', params: { id: product.id } }"
                      class="btn btn-secondary btn-sm"
                    >
                      Edit<span class="sr-only"> {{ product.name }}</span>
                    </RouterLink>
                    <button type="button" class="btn btn-danger btn-sm" @click="pendingDelete = product">
                      Delete<span class="sr-only"> {{ product.name }}</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PaginationNav v-if="meta" :meta="meta" label="Products pagination" @change="goToPage" />
      </template>
    </div>

    <ConfirmDialog
      :open="pendingDelete !== null"
      title="Delete product?"
      :message="deleteMessage"
      confirm-label="Delete"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
