import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { NormalizedApiError } from '@/shared/utils/errors'

export const useUiStore = defineStore('ui', () => {
  const dark = ref(
    typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark'),
  )
  const globalError = ref<NormalizedApiError | null>(null)
  const lastRetry = ref<(() => void) | null>(null)

  function toggleDark() {
    dark.value = !dark.value
    document.documentElement.classList.toggle('dark', dark.value)
    try {
      localStorage.setItem('theme', dark.value ? 'dark' : 'light')
    } catch {
      /* ignore */
    }
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem('theme')
      if (saved === 'dark' || saved === 'light') {
        dark.value = saved === 'dark'
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        dark.value = true
      }
    } catch {
      /* ignore */
    }
    document.documentElement.classList.toggle('dark', dark.value)
  }

  function setError(err: NormalizedApiError | null, retry?: () => void) {
    globalError.value = err
    lastRetry.value = retry ?? null
  }

  function clearError() {
    globalError.value = null
    lastRetry.value = null
  }

  return {
    dark,
    globalError,
    lastRetry,
    toggleDark,
    initTheme,
    setError,
    clearError,
  }
})
