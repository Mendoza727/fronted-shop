/**
 * Misma clave que `INTERNAL_API_KEY` en docker-compose (raíz del repo) / servicios Java.
 * Vite solo expone variables que empiezan por VITE_; sin espacios ni comillas en `.env`.
 */
export function internalApiKey(): string {
  const raw = import.meta.env.VITE_INTERNAL_API_KEY
  const trimmed = typeof raw === 'string' ? raw.trim() : ''
  if (trimmed.length > 0) return trimmed
  return 'dev-internal-api-key'
}

export function internalApiHeaders(): Record<string, string> {
  return { 'X-Internal-Api-Key': internalApiKey() }
}
