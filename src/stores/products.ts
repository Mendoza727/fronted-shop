import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api, withRetry, type ApiError } from '@/shared/services/apiClient'
import type { ProductListResponse, ProductOneResponse } from '@/shared/types/jsonapi'

export interface ProductListParams {
  page: number
  size: number
  sort: string
  status?: string
  sku?: string
  name?: string
}

const TTL_MS = 60_000

interface CacheEntry {
  data: ProductListResponse
  expires: number
}

function cacheKey(p: ProductListParams) {
  return JSON.stringify(p)
}

export const useProductsStore = defineStore('products', () => {
  const list = ref<ProductListResponse | null>(null)
  const listParams = ref<ProductListParams | null>(null)
  const listLoading = ref(false)
  const listError = ref<string | null>(null)
  const listCache = new Map<string, CacheEntry>()

  const one = ref<ProductOneResponse | null>(null)
  const oneLoading = ref(false)
  const oneError = ref<string | null>(null)

  const isEmpty = computed(
    () =>
      !listLoading.value &&
      list.value &&
      Array.isArray(list.value.data) &&
      list.value.data.length === 0,
  )

  async function fetchList(params: ProductListParams, opts?: { bypassCache?: boolean }) {
    listError.value = null
    const key = cacheKey(params)
    if (!opts?.bypassCache) {
      const hit = listCache.get(key)
      if (hit && hit.expires > Date.now()) {
        list.value = hit.data
        listParams.value = params
        return
      }
    }

    listLoading.value = true
    try {
      const res = await withRetry(() =>
        api.get<ProductListResponse>('/api/v1/products', {
          params: {
            page: params.page,
            size: params.size,
            sort: params.sort,
            ...(params.status && { status: params.status }),
            ...(params.sku && { sku: params.sku }),
            ...(params.name && { name: params.name }),
          },
        }),
      )
      list.value = res.data
      listParams.value = params
      listCache.set(key, { data: res.data, expires: Date.now() + TTL_MS })
    } catch (e) {
      list.value = null
      listError.value = (e as ApiError).normalized?.message ?? 'Error loading products'
      throw e
    } finally {
      listLoading.value = false
    }
  }

  async function fetchOne(id: string) {
    oneError.value = null
    oneLoading.value = true
    one.value = null
    try {
      const res = await withRetry(() =>
        api.get<ProductOneResponse>(`/api/v1/products/${id}`),
      )
      one.value = res.data
    } catch (e) {
      oneError.value = (e as ApiError).normalized?.message ?? 'Error loading product'
      throw e
    } finally {
      oneLoading.value = false
    }
  }

  function invalidateListCache() {
    listCache.clear()
  }

  return {
    list,
    listParams,
    listLoading,
    listError,
    isEmpty,
    one,
    oneLoading,
    oneError,
    fetchList,
    fetchOne,
    invalidateListCache,
  }
})
