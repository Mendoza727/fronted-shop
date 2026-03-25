# Manejo de errores

Los errores JSON:API se normalizan en `shared/utils/errors.ts`:

- **404** — recurso no encontrado; no reintentar por defecto.
- **409** — conflicto (stock, idempotencia, etc.).
- **422** — validación (si el backend lo expone).
- **Timeout / red / 502 / 503 / 504** — marcados como `retryable`; el banner global ofrece **Reintentar** cuando la vista registra un callback.

Las vistas llaman a `ui.setError(normalized, () => reload)` para unificar UX.
