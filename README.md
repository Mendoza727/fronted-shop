# Platform frontend (Vue 3)

SPA para el catálogo **Products**, inventario y **compras**, contra el **API Gateway** (JSON:API).

## Stack

Vue 3 (Composition API), Vite, Vue Router, Pinia, TailwindCSS, vue-i18n (EN/ES), Vitest, Playwright.

## Requisitos

- Node.js 20+
- API Gateway en marcha (p. ej. `http://localhost:8080`) con CORS que incluya el origen del frontend (ver raíz del repo / `CORS_ALLOWED_ORIGINS`).

## Configuración

```bash
cd frontend
cp .env.example .env
# Edita VITE_API_BASE_URL si el gateway no está en localhost:8080
# VITE_INTERNAL_API_KEY debe coincidir con INTERNAL_API_KEY del backend (misma clave que en la raíz .env / docker-compose)
npm install
npm run dev
```

Abre `http://localhost:5173`. Genera un JWT como en `docs/JWT.md` y pégalo en la pantalla de login. Las acciones de administración que llaman a **`PUT /api/v1/inventory/.../stock`** envían esa API key en **`X-Internal-Api-Key`**; si no coincide con el valor del servidor, obtendrás **403**.

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Build producción → `dist/` |
| `npm run preview` | Sirve `dist` localmente |
| `npm run test:unit` | Vitest |
| `npm run test:e2e` | Playwright (levanta Vite automáticamente) |

## Docker

Build con URL del API inyectada en build-time:

```bash
docker build -f Dockerfile --build-arg VITE_API_BASE_URL=http://localhost:8080 -t platform-frontend .
```

En Compose (perfil `frontend`): ver `docker-compose.yml` en la raíz del monorepo.

## Documentación ampliada

Ver carpeta [`docs/`](./docs/) de este proyecto.
