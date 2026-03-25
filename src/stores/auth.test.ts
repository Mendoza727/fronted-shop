import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from './auth'

const KEY = 'platform.jwt'

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('stores token in memory and localStorage', () => {
    const a = useAuthStore()
    a.setToken('  abc  ')
    expect(a.token).toBe('abc')
    expect(a.isAuthenticated).toBe(true)
    expect(localStorage.getItem(KEY)).toBe('abc')
  })

  it('logout clears token and storage', () => {
    const a = useAuthStore()
    a.setToken('x')
    a.logout()
    expect(a.token).toBeNull()
    expect(a.isAuthenticated).toBe(false)
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('hydrates from localStorage on first use', () => {
    localStorage.setItem(KEY, 'from-disk')
    const a = useAuthStore()
    expect(a.token).toBe('from-disk')
    expect(a.isAuthenticated).toBe(true)
  })
})
