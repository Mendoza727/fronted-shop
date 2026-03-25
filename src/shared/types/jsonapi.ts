export interface JsonApiErrorItem {
  status?: string
  code?: string
  title?: string
  detail?: string
}

export interface JsonApiErrorBody {
  errors: JsonApiErrorItem[]
}

export interface ProductAttributes {
  sku: string
  name: string
  price: number
  status: string
  createdAt: string
  updatedAt: string
}

export interface JsonApiProduct {
  id: string
  type: string
  attributes: ProductAttributes
}

export interface ProductListResponse {
  data: JsonApiProduct[]
  meta?: {
    page: number
    size: number
    totalElements: number
    totalPages: number
  }
}

export interface ProductOneResponse {
  data: JsonApiProduct
}

export interface InventoryAttributes {
  productId: string
  available: number
  reserved: number
  version: number
}

export interface InventoryResponse {
  data: {
    id: string
    type: string
    attributes: InventoryAttributes
  }
}
