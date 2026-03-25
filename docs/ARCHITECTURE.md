# Arquitectura del frontend

## Carpetas (`src/`)

| Ruta | Rol |
|------|-----|
| `app/` | `App.vue`, layouts (`DefaultLayout.vue`) |
| `modules/auth/` | Vista de login (JWT en memoria) |
| `modules/products/` | Listado y detalle |
| `modules/purchases/` | Formulario de compra + idempotencia |
| `shared/services/` | Cliente HTTP central (`apiClient.ts`) |
| `shared/types/` | Tipos JSON:API |
| `shared/utils/` | Normalización de errores |
| `shared/composables/` | Debounce, estado `online` |
| `shared/components/` | Banner de error global |
| `stores/` | Pinia: `auth`, `products`, `inventory`, `purchases`, `ui` |
| `router/` | Rutas y guard por JWT |
| `i18n/` | Mensajes EN/ES |

## Flujo de datos

1. **Auth:** el JWT se guarda solo en **Pinia** (`auth` store), no en `localStorage`.
2. **API:** `axios` añade `Authorization: Bearer` vía interceptor.
3. **Productos:** `products` store con **caché TTL** (~60s) por clave de parámetros de listado.
4. **Reintentos:** `withRetry` en GET ante errores de red / 503.
5. **UI:** `ui` store para tema oscuro, error global con acción **Reintentar**.

## Code splitting

Rutas cargadas con `import()` dinámico (lazy) en `router/index.ts`.

## Feature flags

`VITE_FEATURE_PURCHASES` — si es `false`, el bloque de compra no se muestra.
