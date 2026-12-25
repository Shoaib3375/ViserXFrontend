<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useAuth } from '@/composables/useAuth'
import { categoriesApi } from '@/services/categories'
import { productsApi } from '@/services/products'
import { getErrorMessage } from '@/utils/errors'
import { formatDateTime, formatPrice } from '@/utils/format'

const { user } = useAuth()

const loading = ref(true)
const error = ref('')
const totals = ref({ products: 0, categories: 0 })
const recentProducts = ref([])

async function load() {
  loading.value = true
  error.value = ''
  try {
    // The list endpoints are paginated, so meta.total gives the counts without loading every row.
    const [products, categories] = await Promise.all([
      productsApi.list({ per_page: 5 }),
      categoriesApi.list({ per_page: 1 }),
    ])
    totals.value = {
      products: products.meta?.total ?? 0,
      categories: categories.meta?.total ?? 0,
    }
    recentProducts.value = products.data ?? []
  } catch (err) {
    error.value = getErrorMessage(err, 'Unable to load the dashboard.')
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader title="Dashboard" :description="user ? `Welcome back, ${user.name}.` : 'Overview of the catalog.'">
      <template #actions>
        <RouterLink :to="{ name: 'categories.create' }" class="btn btn-secondary">Add category</RouterLink>
        <RouterLink :to="{ name: 'products.create' }" class="btn btn-primary">Add product</RouterLink>
      </template>
    </PageHeader>

    <BaseAlert v-if="error" type="error" class="mb-6">
      {{ error }}
      <button type="button" class="link ml-1" @click="load">Try again</button>
    </BaseAlert>

    <section aria-label="Totals" class="grid gap-4 sm:grid-cols-2">
      <RouterLink :to="{ name: 'products' }" class="card block p-6 transition-shadow hover:shadow-md">
        <p class="text-sm font-medium text-slate-500">Total products</p>
        <p class="mt-2 text-3xl font-semibold text-slate-900" data-testid="total-products">
          {{ loading ? '…' : totals.products }}
        </p>
      </RouterLink>
      <RouterLink :to="{ name: 'categories' }" class="card block p-6 transition-shadow hover:shadow-md">
        <p class="text-sm font-medium text-slate-500">Total categories</p>
        <p class="mt-2 text-3xl font-semibold text-slate-900" data-testid="total-categories">
          {{ loading ? '…' : totals.categories }}
        </p>
      </RouterLink>
    </section>

    <section class="card mt-8" aria-labelledby="recent-products-heading">
      <div class="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h2 id="recent-products-heading" class="text-base font-semibold text-slate-900">Recent products</h2>
        <RouterLink :to="{ name: 'products' }" class="link text-sm">View all</RouterLink>
      </div>

      <LoadingSpinner v-if="loading" label="Loading recent products…" />
      <EmptyState
        v-else-if="!error && recentProducts.length === 0"
        title="No products yet"
        description="Products you add will show up here."
      >
        <RouterLink :to="{ name: 'products.create' }" class="btn btn-primary">Add product</RouterLink>
      </EmptyState>
      <ul v-else-if="recentProducts.length > 0" class="divide-y divide-slate-200">
        <li
          v-for="product in recentProducts"
          :key="product.id"
          class="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="min-w-0">
            <RouterLink
              :to="{ name: 'products.edit', params: { id: product.id } }"
              class="font-medium text-slate-900 hover:text-indigo-600"
            >
              {{ product.name }}
            </RouterLink>
            <p class="text-sm text-slate-500">
              {{ product.category?.name ?? 'No category' }} · Added {{ formatDateTime(product.created_at) }}
            </p>
          </div>
          <p class="text-sm font-medium text-slate-900 tabular-nums">{{ formatPrice(product.price) }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
