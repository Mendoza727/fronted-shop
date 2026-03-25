import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api, type ApiError } from '@/shared/services/apiClient'
import { parsePurchaseResponse, type ParsedPurchase } from '@/shared/utils/purchaseFormat'

export const usePurchasesStore = defineStore('purchases', () => {
  const submitting = ref(false)
  const lastError = ref<string | null>(null)

  /**
   * Devuelve datos parseados de la compra o null si el cuerpo no es el esperado.
   */
  async function purchase(productId: string, quantity: number): Promise<ParsedPurchase | null> {
    if (submitting.value) return null
    lastError.value = null
    submitting.value = true
    const idempotencyKey = crypto.randomUUID()
    try {
      const res = await api.post<string>(
        '/api/v1/purchases',
        {
          data: {
            type: 'purchase',
            attributes: { productId, quantity },
          },
        },
        {
          headers: {
            'Idempotency-Key': idempotencyKey,
            'Content-Type': 'application/json',
          },
          transformResponse: [(d) => d],
        },
      )
      return parsePurchaseResponse(res.data)
    } catch (e) {
      const n = (e as ApiError).normalized
      lastError.value = n?.message ?? 'Purchase failed'
      throw e
    } finally {
      submitting.value = false
    }
  }

  function resetFeedback() {
    lastError.value = null
  }

  return { submitting, lastError, purchase, resetFeedback }
})
