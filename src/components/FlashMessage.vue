<script setup>
import BaseAlert from './BaseAlert.vue'
import { useFlash } from '@/composables/useFlash'

const { message, dismissFlash } = useFlash()
</script>

<template>
  <BaseAlert
    v-if="message"
    :key="message.id"
    :type="message.type"
    dismissible
    class="mb-6"
    @dismiss="dismissFlash"
  >
    {{ message.text }}
  </BaseAlert>
</template>
