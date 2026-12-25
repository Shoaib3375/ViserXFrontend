import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getErrorMessage } from '@/utils/errors'

function parsePage(value) {
  const raw = Array.isArray(value) ? value[0] : value
  const page = Number.parseInt(raw, 10)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * Loads one page of a paginated API collection and keeps the page number in `?page=`.
 * `fetchPage(page)` must resolve to a Laravel paginated body `{ data, meta }`.
 */
export function usePaginatedList(fetchPage, { errorMessage = 'Unable to load the list.' } = {}) {
  const route = useRoute()
  const router = useRouter()
  const routeName = route.name

  const items = ref([])
  const meta = ref(null)
  const loading = ref(true)
  const error = ref('')
  const page = computed(() => parsePage(route.query.page))

  // Ignore responses that arrive after a newer request was started.
  let latestRequest = 0

  function goToPage(target, { replace = false } = {}) {
    const query = { ...route.query }
    if (target > 1) query.page = String(target)
    else delete query.page
    return replace ? router.replace({ query }) : router.push({ query })
  }

  async function load() {
    const requestId = ++latestRequest
    let steppingBack = false
    loading.value = true
    error.value = ''

    try {
      const body = await fetchPage(page.value)
      if (requestId !== latestRequest) return

      const rows = Array.isArray(body?.data) ? body.data : []
      const lastPage = Math.max(1, Number(body?.meta?.last_page) || 1)

      if (rows.length === 0 && page.value > lastPage) {
        // The page no longer exists, for example after deleting its last row: step back.
        // The route watcher below loads the new page.
        steppingBack = true
        await goToPage(lastPage, { replace: true })
        return
      }

      items.value = rows
      meta.value = body?.meta ?? null
    } catch (err) {
      if (requestId === latestRequest) {
        error.value = getErrorMessage(err, errorMessage)
      }
    } finally {
      if (requestId === latestRequest && !steppingBack) {
        loading.value = false
      }
    }
  }

  // Reload when ?page= changes, but not while navigating away to another route.
  watch(
    () => route.query.page,
    () => {
      if (route.name === routeName) load()
    },
  )

  onMounted(load)

  return { items, meta, loading, error, page, load, goToPage }
}
