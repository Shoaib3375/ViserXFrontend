import { readonly, ref } from 'vue'

// One page-level message (success or error) that can survive a redirect,
// like a server-side "flash" message.
const message = ref(null)
let pending = null
let sequence = 0

function createMessage(text, type) {
  sequence += 1
  return { id: sequence, text, type }
}

/** Shows the message after the next navigation, e.g. after saving and redirecting to a list. */
function flashOnNextPage(text, type = 'success') {
  pending = createMessage(text, type)
}

/** Shows the message on the current page straight away. */
function flashNow(text, type = 'success') {
  pending = null
  message.value = createMessage(text, type)
}

function dismissFlash() {
  message.value = null
}

/**
 * Called from router.afterEach. A pending message replaces the current one; otherwise the
 * current message is cleared when the path changes. Query-only changes (pagination) keep it.
 */
export function updateFlashOnRouteChange(to, from) {
  if (pending) {
    message.value = pending
    pending = null
  } else if (to.path !== from.path) {
    message.value = null
  }
}

export function useFlash() {
  return {
    message: readonly(message),
    flashOnNextPage,
    flashNow,
    dismissFlash,
  }
}
