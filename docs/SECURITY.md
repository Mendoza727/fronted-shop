# Seguridad en frontend

- **JWT:** almacenado en **memoria** (Pinia). Evita persistencia en `localStorage` para reducir exposición ante XSS.
- **No se usa `v-html`** con datos del API en vistas críticas; textos interpolados como texto plano.
- **Guards:** rutas bajo layout requieren `isAuthenticated`.
- **Compras:** `submitting` en store evita doble envío; `Idempotency-Key` único por intento en cliente.

En producción usar HTTPS, CSP estricta y cookies httpOnly si el backend evoluciona a sesión basada en cookie.
