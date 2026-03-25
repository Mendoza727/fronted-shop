<template>
  <div>
    <section
      class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-store-accent px-6 py-10 text-white shadow-card dark:shadow-card-dark sm:px-10"
    >
      <div
        class="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-amber-400/20 blur-3xl"
        aria-hidden="true"
      />
      <h1 class="relative text-3xl font-bold tracking-tight sm:text-4xl">
        {{ $t('products.listTitle') }}
      </h1>
      <p class="relative mt-3 max-w-xl text-base text-white/85">
        {{ $t('products.catalogSubtitle') }}
      </p>
    </section>

    <section
      class="mt-8 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark"
      :aria-label="$t('products.filters')"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label class="text-xs font-semibold uppercase tracking-wide text-stone-500" for="f-sku">{{
            $t('products.searchSku')
          }}</label>
          <input
            id="f-sku"
            v-model="skuInput"
            type="search"
            class="mt-1.5 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2.5 text-store-ink outline-none ring-store-accent transition placeholder:text-stone-400 focus:border-store-accent focus:ring-2 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
            autocomplete="off"
            :placeholder="$t('products.searchSkuPlaceholder')"
          />
        </div>
        <div>
          <label class="text-xs font-semibold uppercase tracking-wide text-stone-500" for="f-name">{{
            $t('products.searchName')
          }}</label>
          <input
            id="f-name"
            v-model="nameInput"
            type="search"
            class="mt-1.5 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2.5 text-store-ink outline-none ring-store-accent transition placeholder:text-stone-400 focus:border-store-accent focus:ring-2 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
            autocomplete="off"
            :placeholder="$t('products.searchNamePlaceholder')"
          />
        </div>
        <div>
          <label class="text-xs font-semibold uppercase tracking-wide text-stone-500" for="f-status">{{
            $t('products.status')
          }}</label>
          <select
            id="f-status"
            v-model="status"
            class="mt-1.5 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2.5 text-store-ink outline-none focus:border-store-accent focus:ring-2 focus:ring-store-accent dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">{{ $t('products.statusAny') }}</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
        <div>
          <label class="text-xs font-semibold uppercase tracking-wide text-stone-500" for="f-sort">{{
            $t('products.sort')
          }}</label>
          <select
            id="f-sort"
            v-model="sort"
            class="mt-1.5 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2.5 text-store-ink outline-none focus:border-store-accent focus:ring-2 focus:ring-store-accent dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="createdAt,desc">{{ $t('products.sortNewest') }}</option>
            <option value="createdAt,asc">{{ $t('products.sortOldest') }}</option>
            <option value="price,desc">{{ $t('products.sortPriceHigh') }}</option>
            <option value="price,asc">{{ $t('products.sortPriceLow') }}</option>
            <option value="name,asc">{{ $t('products.sortName') }}</option>
            <option value="sku,asc">{{ $t('products.sortSku') }}</option>
          </select>
        </div>
        <div class="sm:col-span-2 lg:col-span-1">
          <label class="text-xs font-semibold uppercase tracking-wide text-stone-500" for="f-size">{{
            $t('products.pageSize')
          }}</label>
          <select
            id="f-size"
            v-model.number="size"
            class="mt-1.5 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2.5 text-store-ink outline-none focus:border-store-accent focus:ring-2 focus:ring-store-accent dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
          >
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>
    </section>

    <div v-if="products.listLoading" class="mt-12 flex justify-center" role="status">
      <div
        class="flex items-center gap-3 rounded-full border border-stone-200 bg-white px-5 py-3 text-stone-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        <span
          class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-store-accent border-t-transparent"
          aria-hidden="true"
        />
        <span>{{ $t('common.loading') }}…</span>
      </div>
    </div>

    <p v-else-if="products.listError && !ui.globalError" class="mt-8 rounded-xl bg-red-50 px-4 py-3 text-red-800 dark:bg-red-950/40 dark:text-red-200">
      {{ products.listError }}
    </p>

    <p v-else-if="products.isEmpty" class="mt-12 text-center text-lg text-stone-500 dark:text-slate-400">
      {{ $t('products.empty') }}
    </p>

    <div v-else-if="products.list" class="mt-8">
      <ul
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        role="list"
      >
        <li v-for="row in products.list.data" :key="row.id">
          <article
            class="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark dark:hover:shadow-xl"
          >
            <div
              class="relative aspect-[4/3] w-full overflow-hidden"
              :style="{ background: productCardGradient(row.id) }"
            >
              <div
                class="absolute inset-0 flex items-center justify-center text-5xl font-bold text-white/25 transition group-hover:text-white/35"
                aria-hidden="true"
              >
                {{ initials(row.attributes.name) }}
              </div>
              <span
                class="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-stone-800 shadow-sm dark:bg-slate-900/90 dark:text-slate-100"
              >
                {{ row.attributes.status === 'ACTIVE' ? $t('products.badgeActive') : $t('products.badgeInactive') }}
              </span>
            </div>
            <div class="flex flex-1 flex-col p-4">
              <p class="font-mono text-xs text-stone-500 dark:text-slate-400">{{ row.attributes.sku }}</p>
              <h2 class="mt-1 line-clamp-2 text-lg font-semibold text-store-ink dark:text-white">
                {{ row.attributes.name }}
              </h2>
              <p class="mt-3 text-2xl font-bold text-store-accent dark:text-amber-500">
                {{ formatPrice(row.attributes.price) }}
              </p>
              <RouterLink
                class="mt-4 inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 dark:bg-white dark:text-slate-900 dark:hover:bg-stone-200"
                :to="{ name: 'product-detail', params: { id: row.id } }"
              >
                {{ $t('products.viewDetails') }}
              </RouterLink>
            </div>
          </article>
        </li>
      </ul>

      <div
        class="mt-10 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white px-4 py-4 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900"
      >
        <span class="text-sm text-stone-600 dark:text-slate-400">
          {{
            $t('products.paginationSummary', {
              page: meta.page + 1,
              totalPages: displayTotalPages,
              total: meta.totalElements,
            })
          }}
        </span>
        <div class="flex gap-2">
          <button
            type="button"
            class="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:hover:bg-slate-800"
            :disabled="page <= 0 || products.listLoading"
            @click="page--"
          >
            {{ $t('products.prev') }}
          </button>
          <button
            type="button"
            class="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:hover:bg-slate-800"
            :disabled="page >= meta.totalPages - 1 || products.listLoading || meta.totalPages <= 1"
            @click="page++"
          >
            {{ $t('products.next') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProductsStore } from '@/stores/products'
import { useUiStore } from '@/stores/ui'
import type { ApiError } from '@/shared/services/apiClient'
import type { ProductListParams } from '@/stores/products'
import { productCardGradient } from '@/shared/utils/productVisual'

const products = useProductsStore()
const ui = useUiStore()
const { locale } = useI18n({ useScope: 'global' })

const page = ref(0)
const size = ref(20)
const sort = ref('createdAt,desc')
const status = ref('')
const skuInput = ref('')
const nameInput = ref('')
const debouncedSku = ref('')
const debouncedName = ref('')

let tSku: ReturnType<typeof setTimeout> | undefined
let tName: ReturnType<typeof setTimeout> | undefined

watch(skuInput, (v) => {
  if (tSku) clearTimeout(tSku)
  tSku = setTimeout(() => {
    debouncedSku.value = v
    page.value = 0
  }, 350)
})

watch(nameInput, (v) => {
  if (tName) clearTimeout(tName)
  tName = setTimeout(() => {
    debouncedName.value = v
    page.value = 0
  }, 350)
})

const meta = computed(() => {
  const m = products.list?.meta
  return {
    page: m?.page ?? 0,
    size: m?.size ?? size.value,
    totalElements: m?.totalElements ?? 0,
    totalPages: m?.totalPages ?? 1,
  }
})

const displayTotalPages = computed(() => Math.max(1, meta.value.totalPages))

function formatPrice(value: number) {
  return new Intl.NumberFormat(locale.value === 'es' ? 'es-ES' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value)
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function buildParams(): ProductListParams {
  return {
    page: page.value,
    size: size.value,
    sort: sort.value,
    ...(status.value && { status: status.value }),
    ...(debouncedSku.value.trim() && { sku: debouncedSku.value.trim() }),
    ...(debouncedName.value.trim() && { name: debouncedName.value.trim() }),
  }
}

async function load() {
  ui.clearError()
  try {
    await products.fetchList(buildParams())
  } catch (e) {
    const n = (e as ApiError).normalized
    if (n) ui.setError(n, () => load())
  }
}

watch([page, size, sort, status, debouncedSku, debouncedName], () => {
  load()
})

onMounted(() => {
  debouncedSku.value = skuInput.value
  debouncedName.value = nameInput.value
  load()
})
</script>
