/**
 * Llamadas HTTP del panel admin → API Gateway (mismo origen que `api`).
 *
 * | Método | Ruta |
 * |--------|------|
 * | GET | `/api/v1/products` (lista; en la vista se usa `useProductsStore().fetchList`) |
 * | POST | `/api/v1/products` (crear) |
 * | PATCH | `/api/v1/products/{id}` (actualizar) |
 * | DELETE | `/api/v1/products/{id}` (eliminar) |
 * | GET | `/api/v1/inventory/{productId}` (leer stock) |
 * | PUT | `/api/v1/inventory/{productId}/stock` (fijar stock; JWT + `X-Internal-Api-Key`) |
 */
import { api } from '@/shared/services/apiClient'
import { internalApiHeaders } from '@/shared/utils/internalApi'
import type { InventoryResponse } from '@/shared/types/jsonapi'

export interface ProductCreateBody {
  data: {
    type: 'product'
    attributes: {
      sku: string
      name: string
      price: number
      status: string
    }
  }
}

export interface ProductPatchBody {
  data: {
    type: 'product'
    attributes: {
      name: string
      price: number
      status: string
    }
  }
}

export interface StockPutBody {
  data: {
    type: 'stock'
    attributes: { available: number }
  }
}

const PRODUCTS_BASE = '/api/v1/products'

export function adminCreateProduct(body: ProductCreateBody) {
  return api.post(PRODUCTS_BASE, body)
}

export function adminUpdateProduct(productId: string, body: ProductPatchBody) {
  return api.patch(`${PRODUCTS_BASE}/${productId}`, body)
}

export function adminDeleteProduct(productId: string) {
  return api.delete(`${PRODUCTS_BASE}/${productId}`)
}

/** Lectura de inventario (solo JWT). */
export function adminGetInventory(productId: string) {
  return api.get<InventoryResponse>(`/api/v1/inventory/${productId}`)
}

/** Fijar stock: `PUT /api/v1/inventory/{productId}/stock` vía gateway (Bearer + `X-Internal-Api-Key`). */
export function adminSetStock(productId: string, body: StockPutBody) {
  const path = `/api/v1/inventory/${encodeURIComponent(productId)}/stock`
  return api.put(path, body, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...internalApiHeaders(),
    },
  })
}
