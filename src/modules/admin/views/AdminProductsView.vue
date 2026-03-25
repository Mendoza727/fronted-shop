<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold text-store-ink dark:text-white">{{ $t('admin.title') }}</h1>
      <button
        type="button"
        class="rounded-xl bg-store-accent px-4 py-2 text-sm font-semibold text-white"
        @click="showCreate = !showCreate"
      >
        {{ showCreate ? $t('admin.cancel') : $t('admin.newProduct') }}
      </button>
    </div>

    <p
      v-if="lastRequest"
      class="mt-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 font-mono text-xs text-stone-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
      role="status"
    >
      {{ $t('admin.lastRequest') }}: <strong>{{ lastRequest }}</strong>
    </p>

    <section
      v-if="showCreate"
      class="mt-6 rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
    >
      <h2 class="font-semibold text-store-ink dark:text-white">{{ $t('admin.createProduct') }}</h2>
      <p class="mt-1 text-xs text-stone-500">{{ $t('admin.hintCreate') }}</p>
      <div class="mt-3 grid gap-3 sm:grid-cols-2">
        <input
          v-model="createForm.sku"
          type="text"
          :placeholder="$t('products.sku')"
          class="rounded-xl border border-stone-200 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
        />
        <input
          v-model="createForm.name"
          type="text"
          :placeholder="$t('products.name')"
          class="rounded-xl border border-stone-200 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
        />
        <input
          v-model.number="createForm.price"
          type="number"
          min="0"
          step="0.01"
          :placeholder="$t('products.price')"
          class="rounded-xl border border-stone-200 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
        />
        <select
          v-model="createForm.status"
          class="rounded-xl border border-stone-200 px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
        >
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </div>
      <button
        type="button"
        class="mt-3 rounded-xl bg-store-sage px-4 py-2 text-sm font-semibold text-white"
        @click="onCreate"
      >
        {{ $t('admin.save') }} → POST /api/v1/products
      </button>
    </section>

    <div v-if="products.listLoading || stockHydrating" class="mt-8 text-stone-500">
      {{ stockHydrating ? $t('admin.loadingStock') : $t('common.loading') }}…
    </div>
    <p v-else-if="products.listError" class="mt-4 text-red-600">{{ products.listError }}</p>

    <div v-else-if="products.list" class="mt-6 overflow-x-auto">
      <table class="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr class="border-b border-stone-200 dark:border-slate-700">
            <th class="p-2">{{ $t('products.sku') }}</th>
            <th class="p-2">{{ $t('products.name') }}</th>
            <th class="p-2">{{ $t('products.price') }}</th>
            <th class="p-2">{{ $t('products.status') }}</th>
            <th class="p-2">{{ $t('admin.stock') }}</th>
            <th class="p-2" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in products.list.data"
            :key="row.id"
            class="border-b border-stone-100 dark:border-slate-800"
          >
            <td class="p-2 font-mono text-xs">{{ row.attributes.sku }}</td>
            <td class="p-2">
              <template v-if="editingId === row.id">
                <input
                  v-model="editForm.name"
                  type="text"
                  class="w-full rounded border border-stone-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-950"
                />
              </template>
              <template v-else>{{ row.attributes.name }}</template>
            </td>
            <td class="p-2">
              <template v-if="editingId === row.id">
                <input
                  v-model.number="editForm.price"
                  type="number"
                  min="0"
                  step="0.01"
                  class="w-24 rounded border border-stone-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-950"
                />
              </template>
              <template v-else>{{ row.attributes.price }}</template>
            </td>
            <td class="p-2">
              <template v-if="editingId === row.id">
                <select
                  v-model="editForm.status"
                  class="rounded border border-stone-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </template>
              <template v-else>{{ row.attributes.status }}</template>
            </td>
            <td class="p-2">
              <div class="flex flex-col gap-1">
                <div class="flex items-center gap-1">
                  <input
                    v-model.number="stockInputs[row.id]"
                    type="number"
                    min="0"
                    class="w-20 rounded border border-stone-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-950"
                  />
                  <button
                    type="button"
                    class="rounded bg-amber-700 px-2 py-1 text-xs text-white"
                    @click="setStock(row.id)"
                  >
                    PUT stock
                  </button>
                </div>
                <span class="text-[10px] text-stone-400">GET /inventory/{{ row.id.slice(0, 8) }}…</span>
              </div>
            </td>
            <td class="p-2">
              <div class="flex flex-wrap gap-1">
                <template v-if="editingId === row.id">
                  <button type="button" class="text-xs text-store-sage" @click="saveEdit(row.id)">
                    PATCH
                  </button>
                  <button type="button" class="text-xs text-stone-500" @click="cancelEdit">
                    {{ $t('admin.cancel') }}
                  </button>
                </template>
                <template v-else>
                  <button type="button" class="text-xs text-blue-600" @click="startEdit(row)">
                    {{ $t('admin.edit') }}
                  </button>
                  <button type="button" class="text-xs text-red-600" @click="removeProduct(row.id)">
                    DELETE
                  </button>
                </template>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Swal from 'sweetalert2'
import {
  adminCreateProduct,
  adminDeleteProduct,
  adminGetInventory,
  adminSetStock,
  adminUpdateProduct,
} from '@/modules/admin/api/adminApi'
import { useProductsStore } from '@/stores/products'
import type { JsonApiProduct } from '@/shared/types/jsonapi'
import type { ApiError } from '@/shared/services/apiClient'

const { t } = useI18n()
const products = useProductsStore()
const showCreate = ref(false)
const editingId = ref<string | null>(null)
const stockInputs = reactive<Record<string, number>>({})
const stockHydrating = ref(false)
const lastRequest = ref<string | null>(null)
const createForm = reactive({ sku: '', name: '', price: 0, status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' })
const editForm = reactive({ name: '', price: 0, status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' })

function errorDetail(e: unknown): string {
  const n = (e as ApiError).normalized
  return n?.message ?? String(e)
}

async function reload() {
  lastRequest.value = 'GET /api/v1/products?page=0&size=100&sort=name,asc'
  products.invalidateListCache()
  await products.fetchList({ page: 0, size: 100, sort: 'name,asc' })
  for (const row of products.list?.data ?? []) {
    if (stockInputs[row.id] === undefined) stockInputs[row.id] = 0
  }
  await hydrateStockFromInventory()
}

async function hydrateStockFromInventory() {
  const rows = products.list?.data ?? []
  if (rows.length === 0) return
  stockHydrating.value = true
  try {
    await Promise.all(
      rows.map(async (row) => {
        const path = `GET /api/v1/inventory/${row.id}`
        try {
          lastRequest.value = path
          const res = await adminGetInventory(row.id)
          stockInputs[row.id] = res.data.data.attributes.available
        } catch {
          stockInputs[row.id] = stockInputs[row.id] ?? 0
        }
      }),
    )
    lastRequest.value = `GET /api/v1/inventory/{id} × ${rows.length} (stock actual)`
  } finally {
    stockHydrating.value = false
  }
}

onMounted(() => {
  reload()
})

function startEdit(row: JsonApiProduct) {
  editingId.value = row.id
  editForm.name = row.attributes.name
  editForm.price = row.attributes.price
  editForm.status = row.attributes.status as 'ACTIVE' | 'INACTIVE'
}

function cancelEdit() {
  editingId.value = null
}

async function saveEdit(id: string) {
  const path = `PATCH /api/v1/products/${id}`
  // No await: Swal.fire solo resuelve al cerrar el modal; con loader sin botón bloquearía la petición.
  Swal.fire({
    title: t('admin.saving'),
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  })
  try {
    lastRequest.value = path
    await adminUpdateProduct(id, {
      data: {
        type: 'product',
        attributes: {
          name: editForm.name,
          price: editForm.price,
          status: editForm.status,
        },
      },
    })
    Swal.close()
    await Swal.fire({ icon: 'success', title: t('admin.saved'), text: path })
    editingId.value = null
    await reload()
  } catch (e) {
    Swal.close()
    await Swal.fire({
      icon: 'error',
      title: t('admin.error'),
      text: `${t('admin.patchFailed')}\n${errorDetail(e)}`,
    })
  }
}

async function onCreate() {
  if (!createForm.sku.trim() || !createForm.name.trim()) {
    await Swal.fire({ icon: 'warning', title: t('admin.validation') })
    return
  }
  const path = 'POST /api/v1/products'
  Swal.fire({
    title: t('admin.saving'),
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  })
  try {
    lastRequest.value = path
    await adminCreateProduct({
      data: {
        type: 'product',
        attributes: {
          sku: createForm.sku.trim(),
          name: createForm.name.trim(),
          price: createForm.price,
          status: createForm.status,
        },
      },
    })
    Swal.close()
    await Swal.fire({ icon: 'success', title: t('admin.created'), text: path })
    showCreate.value = false
    createForm.sku = ''
    createForm.name = ''
    createForm.price = 0
    await reload()
  } catch (e) {
    Swal.close()
    await Swal.fire({
      icon: 'error',
      title: t('admin.error'),
      text: `${t('admin.createFailed')}\n${errorDetail(e)}`,
    })
  }
}

async function setStock(productId: string) {
  const n = stockInputs[productId]
  if (n == null || n < 0 || !Number.isFinite(n)) {
    await Swal.fire({ icon: 'warning', title: t('admin.invalidStock') })
    return
  }
  const path = `PUT /api/v1/inventory/${productId}/stock`
  Swal.fire({
    title: t('admin.updatingStock'),
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  })
  try {
    lastRequest.value = path
    await adminSetStock(productId, {
      data: {
        type: 'stock',
        attributes: { available: Math.floor(n) },
      },
    })
    Swal.close()
    await Swal.fire({ icon: 'success', title: t('admin.stockUpdated'), text: path })
  } catch (e) {
    Swal.close()
    await Swal.fire({
      icon: 'error',
      title: t('admin.error'),
      text: `${t('admin.stockFailed')}\n${errorDetail(e)}`,
    })
  }
}

async function removeProduct(id: string) {
  const c = await Swal.fire({
    icon: 'warning',
    title: t('admin.confirmDelete'),
    showCancelButton: true,
    confirmButtonText: t('admin.delete'),
    cancelButtonText: t('admin.cancel'),
  })
  if (!c.isConfirmed) return
  const path = `DELETE /api/v1/products/${id}`
  Swal.fire({
    title: t('admin.deleting'),
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  })
  try {
    lastRequest.value = path
    await adminDeleteProduct(id)
    Swal.close()
    await Swal.fire({ icon: 'success', title: t('admin.deleted'), text: path })
    await reload()
  } catch (e) {
    Swal.close()
    await Swal.fire({
      icon: 'error',
      title: t('admin.error'),
      text: `${t('admin.deleteFailed')}\n${errorDetail(e)}`,
    })
  }
}
</script>
