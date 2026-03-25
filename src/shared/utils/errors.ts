import type { AxiosError } from 'axios'
import type { JsonApiErrorBody } from '@/shared/types/jsonapi'

export interface NormalizedApiError {
  status: number
  code: string
  message: string
  retryable: boolean
}

function isJsonApiErrors(body: unknown): body is JsonApiErrorBody {
  return (
    typeof body === 'object' &&
    body !== null &&
    'errors' in body &&
    Array.isArray((body as JsonApiErrorBody).errors)
  )
}

function coerceResponseBody(data: unknown): unknown {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as unknown
    } catch {
      return data
    }
  }
  return data
}

function springStyleMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null
  const o = body as Record<string, unknown>
  if (typeof o.detail === 'string' && o.detail) return o.detail
  if (typeof o.message === 'string' && o.message) return o.message
  return null
}

/** Inventory/gateway: errores con `meta.path`, `meta.correlationId`. */
function appendErrorMeta(body: unknown, message: string): string {
  if (typeof body !== 'object' || body === null || !('meta' in body)) return message
  const m = (body as { meta?: Record<string, string> }).meta
  if (!m) return message
  const bits: string[] = []
  if (m.path) bits.push(`path=${m.path}`)
  if (m.method) bits.push(`method=${m.method}`)
  if (m.correlationId) bits.push(`correlationId=${m.correlationId}`)
  if (bits.length === 0) return message
  return `${message}\n(${bits.join(' · ')})`
}

export function normalizeAxiosError(err: unknown): NormalizedApiError {
  const ax = err as AxiosError
  const status = ax.response?.status ?? 0
  const body = coerceResponseBody(ax.response?.data)

  let code = 'NETWORK'
  let message = ax.message || 'Network error'
  let retryable = status === 0 || status === 503 || status === 502 || status === 504

  if (status === 408 || ax.code === 'ECONNABORTED') {
    code = 'TIMEOUT'
    message = 'Request timed out'
    retryable = true
  }

  if (isJsonApiErrors(body) && body.errors[0]) {
    const e = body.errors[0]
    code = e.code || String(status || 'ERROR')
    message = appendErrorMeta(body, e.detail || e.title || message)
  } else {
    const spring = springStyleMessage(body)
    if (spring) message = appendErrorMeta(body, spring)
    else if (typeof body === 'string' && body.length > 0 && body.length < 500) message = body
  }

  if (status === 404) {
    code = 'NOT_FOUND'
    retryable = false
  }
  if (status === 409) {
    code = code === 'NETWORK' ? 'CONFLICT' : code
    retryable = false
  }
  if (status === 422) {
    code = 'VALIDATION'
    retryable = false
  }

  return { status, code, message, retryable }
}
