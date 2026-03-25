export interface ParsedPurchase {
  quantity: number
  availableAfter: number
  productId?: string
}

export function parsePurchaseResponse(raw: unknown): ParsedPurchase | null {
  if (raw == null) return null
  let o: unknown = raw
  if (typeof raw === 'string') {
    try {
      o = JSON.parse(raw)
    } catch {
      return null
    }
  }
  if (typeof o !== 'object' || o === null) return null
  const data = (o as { data?: { attributes?: Record<string, unknown> } }).data
  const a = data?.attributes
  if (!a) return null
  const quantity = Number(a.quantity)
  const availableAfter = Number(a.availableAfter)
  if (!Number.isFinite(quantity) || !Number.isFinite(availableAfter)) return null
  return {
    quantity,
    availableAfter,
    productId: typeof a.productId === 'string' ? a.productId : undefined,
  }
}
