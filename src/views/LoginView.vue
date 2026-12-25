<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseAlert from '@/components/BaseAlert.vue'
import FormField from '@/components/FormField.vue'
import IconSpinner from '@/components/IconSpinner.vue'
import { useAuth } from '@/composables/useAuth'
import { getErrorMessage, getErrorStatus, getValidationErrors } from '@/utils/errors'
import { safeRedirectPath } from '@/utils/redirect'
import { validateLogin } from '@/utils/validation'

const route = useRoute()
const router = useRouter()
const { login } = useAuth()

const form = reactive({ email: '', password: '' })
const errors = ref({})
const formError = ref('')
const submitting = ref(false)

const sessionExpired = computed(() => route.query.expired === '1')
// Only shown by the Vite dev server; the account comes from the backend's local seeder.
const showDemoCredentials = import.meta.env.DEV

async function submit() {
  formError.value = ''
  errors.value = validateLogin(form)
  if (Object.keys(errors.value).length > 0) return

  submitting.value = true
  try {
    await login({ email: form.email.trim(), password: form.password })
    await router.replace(safeRedirectPath(route.query.redirect) ?? { name: 'dashboard' })
  } catch (error) {
    const fieldErrors = getValidationErrors(error)
    const status = getErrorStatus(error)

    if (fieldErrors) {
      errors.value = fieldErrors
    } else if (status === 401) {
      formError.value = 'Invalid email or password.'
    } else if (status === 429) {
      formError.value = 'Too many sign-in attempts. Please wait a minute and try again.'
    } else {
      formError.value = getErrorMessage(error, 'Unable to sign in. Please try again.')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm">
      <div class="mb-8 text-center">
        <span
          class="inline-flex size-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white"
          aria-hidden="true"
          >VX</span
        >
        <h1 class="mt-4 text-2xl font-semibold tracking-tight text-slate-900">Sign in to ViserX Admin</h1>
        <p class="mt-1 text-sm text-slate-500">Manage products and categories.</p>
      </div>

      <div class="card p-6">
        <BaseAlert v-if="formError" type="error" class="mb-4">{{ formError }}</BaseAlert>
        <BaseAlert v-else-if="sessionExpired" type="warning" class="mb-4">
          Your session has expired. Please sign in again.
        </BaseAlert>

        <form class="space-y-4" novalidate @submit.prevent="submit">
          <FormField id="email" v-slot="{ field }" label="Email" :error="errors.email" required>
            <input
              v-bind="field"
              v-model="form.email"
              type="email"
              name="email"
              autocomplete="username"
              class="form-input"
              :disabled="submitting"
            />
          </FormField>

          <FormField id="password" v-slot="{ field }" label="Password" :error="errors.password" required>
            <input
              v-bind="field"
              v-model="form.password"
              type="password"
              name="password"
              autocomplete="current-password"
              class="form-input"
              :disabled="submitting"
            />
          </FormField>

          <button type="submit" class="btn btn-primary w-full" :disabled="submitting">
            <IconSpinner v-if="submitting" />
            {{ submitting ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>
      </div>

      <p v-if="showDemoCredentials" class="mt-6 text-center text-xs text-slate-500">
        Local demo account: <span class="font-medium text-slate-700">admin@example.com</span> /
        <span class="font-medium text-slate-700">password</span>
      </p>
    </div>
  </div>
</template>
