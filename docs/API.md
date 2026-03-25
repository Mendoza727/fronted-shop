# Integración API

- **Base URL:** `VITE_API_BASE_URL` (gateway), ej. `http://localhost:8080`.
- **Contrato:** JSON:API (`data`, `attributes`, `errors[]`).
- **Autenticación:** cabecera `Authorization: Bearer <JWT>` (HS256, mismo secreto que backend).

## Endpoints usados

| Método | Ruta | Uso |
|--------|------|-----|
| GET | `/api/v1/products` | Lista paginada + filtros |
| GET | `/api/v1/products/{id}` | Detalle |
| GET | `/api/v1/inventory/{productId}` | Stock |
| POST | `/api/v1/purchases` | Compra (`Idempotency-Key: UUID` generado en cliente) |

Documentación backend: `../../docs/API-REFERENCE.md`.
