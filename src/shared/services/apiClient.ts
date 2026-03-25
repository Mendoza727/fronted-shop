import axios, { type AxiosError } from 'axios'
import { useAuthStore } from '@/stores/auth'
import { normalizeAxiosError, type NormalizedApiError } from '@/shared/utils/errors'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 30_000,
})

api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

export type ApiError = AxiosError & { normalized?: NormalizedApiError }

api.interceptors.response.use(
  (res) => res,
  (err: ApiError) => {
    err.normalized = normalizeAxiosError(err)
    return Promise.reject(err)
  },
)

/** Reintentos simples para GET idempotentes. */
export async function withRetry<T>(
  fn: () => Promise<T>,
  attempts = 3,
  delayMs = 400,
): Promise<T> {
  let last: unknown
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn()
    } catch (e) {
      last = e
      const n = (e as ApiError).normalized
      if (!n?.retryable || i === attempts - 1) throw e
      await new Promise((r) => setTimeout(r, delayMs * (i + 1)))
    }
  }
  throw last
}
