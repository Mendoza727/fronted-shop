import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'platform.admin.session'
const USER = 'admin'
const PASS = 'admin'

function readFlag(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export const useAdminSessionStore = defineStore('adminSession', () => {
  const loggedIn = ref(readFlag())

  const isAdminLoggedIn = computed(() => loggedIn.value)

  function login(username: string, password: string): boolean {
    if (username === USER && password === PASS) {
      loggedIn.value = true
      try {
        sessionStorage.setItem(STORAGE_KEY, '1')
      } catch {
        /* ignore */
      }
      return true
    }
    return false
  }

  function logout() {
    loggedIn.value = false
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }

  return { isAdminLoggedIn, login, logout }
})
