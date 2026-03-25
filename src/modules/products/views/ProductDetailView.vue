<template>
  <div>
    <RouterLink
      :to="{ name: 'products' }"
      class="inline-flex items-center gap-1 text-sm font-medium text-store-accent hover:text-store-accenthover dark:text-amber-400"
    >
      <span aria-hidden="true">←</span> {{ $t('products.back') }}
    </RouterLink>

    <div
      v-if="products.oneLoading || inv.loading"
      class="mt-10 flex justify-center text-stone-500 dark:text-slate-400"
      role="status"
    >
      <span
        class="mr-2 inline-block h-5 w-5 animate-spin rounded-full border-2 border-store-accent border-t-transparent"
        aria-hidden="true"
      />
      {{ $t('common.loading') }}…
    </div>

    <p v-else-if="products.oneError && !ui.globalError" class="mt-6 rounded-xl bg-red-50 px-4 py-3 text-red-800 dark:bg-red-950/40 dark:text-red-200">
      {{ products.oneError }}
    </p>

    <template v-else-if="products.one">
      <div
        class="mt-6 overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark"
      >
        <div
          class="relative aspect-[21/9] min-h-[140px] w-full sm:aspect-[3/1]"
          :style="{ background: productCardGradient(products.one.data.id) }"
        >
          <div
            class="absolute inset-0 flex items-center justify-center text-6xl font-bold text-white/25 sm:text-8xl"
            aria-hidden="true"
          >
            {{ initials(products.one.data.attributes.name) }}
          </div>
        </div>
        <div class="p-6 sm:p-8">
          <p class="font-mono text-sm text-stone-500 dark:text-slate-400">
            {{ products.one.data.attributes.sku }}
          </p>
          <h1 class="mt-2 text-3xl font-bold text-store-ink dark:text-white sm:text-4xl">
            {{ products.one.data.attributes.name }}
          </h1>
          <p class="mt-4 text-4xl font-bold text-store-accent dark:text-amber-500">
            {{ formatPrice(products.one.data.attributes.price) }}
          </p>
          <span
            class="mt-4 inline-block rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-stone-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {{ products.one.data.attributes.status }}
          </span>
        </div>
      </div>

      <section
        class="mt-8 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark"
      >
        <h2 class="text-lg font-semibold text-store-ink dark:text-white">{{ $t('products.inventory') }}</h2>
        <p v-if="inv.error" class="mt-2 text-red-600 dark:text-red-400">{{ inv.error }}</p>
        <dl v-else-if="inv.item" class="mt-4 grid gap-6 sm:grid-cols-2">
          <div class="rounded-xl bg-store-cream p-4 dark:bg-slate-800/80">
            <dt class="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-slate-400">
              {{ $t('products.available') }}
            </dt>
            <dd class="mt-1 text-3xl font-bold text-store-sage dark:text-lime-400">
              {{ inv.item.data.attributes.available }}
            </dd>
          </div>
          <div class="rounded-xl bg-store-cream p-4 dark:bg-slate-800/80">
            <dt class="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-slate-400">
              {{ $t('products.reserved') }}
            </dt>
            <dd class="mt-1 text-3xl font-bold text-stone-800 dark:text-slate-100">
              {{ inv.item.data.attributes.reserved }}
            </dd>
          </div>
        </dl>
      </section>

      <ProductOrderCard
        v-model:quantity="orderQty"
        :product-id="products.one.data.id"
        :available-stock="availableStock"
        :product-name="products.one.data.attributes.name"
        :product-sku="products.one.data.attributes.sku"
        :unit-price="products.one.data.attributes.price"
        @purchased="onPurchased"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProductsStore } from '@/stores/products'
import { useInventoryStore } from '@/stores/inventory'
import { usePurchasesStore } from '@/stores/purchases'
import { useUiStore } from '@/stores/ui'
import type { ApiError } from '@/shared/services/apiClient'
import ProductOrderCard from '@/modules/products/components/ProductOrderCard.vue'
import { productCardGradient } from '@/shared/utils/productVisual'

const route = useRoute()
const products = useProductsStore()
const inv = useInventoryStore()
const purchases = usePurchasesStore()
const ui = useUiStore()
const { locale } = useI18n({ useScope: 'global' })

const id = computed(() => route.params.id as string)
const orderQty = ref(1)

const availableStock = computed(() => inv.item?.data.attributes.available ?? null)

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

async function onPurchased() {
  await loadInventoryOnly()
}

async function load() {
  ui.clearError()
  inv.clear()
  purchases.resetFeedback()
  orderQty.value = 1
  try {
    await products.fetchOne(id.value)
  } catch (e) {
    const n = (e as ApiError).normalized
    if (n) ui.setError(n, () => load())
    return
  }
  try {
    await inv.fetchByProductId(id.value)
  } catch (e) {
    const n = (e as ApiError).normalized
    if (n) ui.setError(n, () => loadInventoryOnly())
  }
}

async function loadInventoryOnly() {
  try {
    await inv.fetchByProductId(id.value)
  } catch {
    /* handled */
  }
}

watch(id, () => {
  load()
})

onMounted(() => {
  load()
})
</script>
