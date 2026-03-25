import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api, withRetry, type ApiError } from '@/shared/services/apiClient'
import type { InventoryResponse } from '@/shared/types/jsonapi'

export const useInventoryStore = defineStore('inventory', () => {
  const item = ref<InventoryResponse | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchByProductId(productId: string) {
    error.value = null
    loading.value = true
    item.value = null
    try {
      const res = await withRetry(() =>
        api.get<InventoryResponse>(`/api/v1/inventory/${productId}`),
      )
      item.value = res.data
    } catch (e) {
      error.value = (e as ApiError).normalized?.message ?? 'Inventory unavailable'
      throw e
    } finally {
      loading.value = false
    }
  }

  function clear() {
    item.value = null
    error.value = null
  }

  return { item, loading, error, fetchByProductId, clear }
})
