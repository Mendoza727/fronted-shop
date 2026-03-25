import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'platform.jwt'

function readStoredToken(): string | null {
  try {
    const t = localStorage.getItem(STORAGE_KEY)
    const s = t?.trim()
    return s?.length ? s : null
  } catch {
    return null
  }
}

function persistToken(t: string | null) {
  try {
    if (t) localStorage.setItem(STORAGE_KEY, t)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore quota / private mode */
  }
}

/**
 * JWT en Pinia; también en localStorage para sobrevivir recargas. Se borra al cerrar sesión.
 */
export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(readStoredToken())

  const isAuthenticated = computed(() => !!token.value?.trim())

  function setToken(raw: string | null) {
    const t = raw?.trim() ?? ''
    token.value = t.length ? t : null
    persistToken(token.value)
  }

  function logout() {
    token.value = null
    persistToken(null)
  }

  return { token, isAuthenticated, setToken, logout }
})
