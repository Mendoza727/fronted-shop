<template>
  <div
    v-if="ui.globalError"
    class="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
    role="alert"
  >
    <p class="font-medium">{{ ui.globalError.message }}</p>
    <p class="mt-1 text-sm opacity-90">Code: {{ ui.globalError.code }} (HTTP {{ ui.globalError.status }})</p>
    <div class="mt-3 flex gap-2">
      <button
        v-if="ui.lastRetry && ui.globalError.retryable"
        type="button"
        class="rounded bg-red-700 px-3 py-1 text-sm text-white hover:bg-red-800"
        @click="retry"
      >
        {{ $t('errors.retry') }}
      </button>
      <button
        type="button"
        class="rounded border border-red-300 px-3 py-1 text-sm dark:border-red-700"
        @click="ui.clearError()"
      >
        {{ $t('errors.dismiss') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

function retry() {
  ui.clearError()
  ui.lastRetry?.()
}
</script>
