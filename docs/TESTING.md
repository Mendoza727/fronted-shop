# Testing

## Unitario (Vitest)

```bash
npm run test:unit
```

Incluye pruebas del store `auth`. Ampliar con mocks de `axios` para stores `products` / `inventory`.

## E2E (Playwright)

```bash
npm run test:e2e
```

Arranca Vite en `5173` y ejecuta flujos sin JWT (login y redirección). Para flujos con API real, exporta un JWT válido y amplía los tests (por ejemplo rellenar textarea y navegar al catálogo).
