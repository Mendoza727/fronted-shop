<template>
  <section
    v-if="features.purchases"
    class="mt-8 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark"
    :aria-label="$t('purchase.title')"
  >
    <h2 class="text-lg font-semibold text-store-ink dark:text-white">{{ $t('purchase.title') }}</h2>
    <p class="mt-1 text-xs text-stone-500 dark:text-slate-400">{{ $t('purchase.sameQtyHint') }}</p>

    <p v-if="availableStock === null" class="mt-3 text-sm text-amber-700 dark:text-amber-400">
      {{ $t('purchase.stockUnknown') }}
    </p>

    <div class="mt-4 flex flex-wrap items-end gap-4">
      <div>
        <label class="text-xs font-semibold uppercase tracking-wide text-stone-500" for="order-qty">{{
          $t('purchase.quantity')
        }}</label>
        <input
          id="order-qty"
          :value="quantity"
          type="number"
          min="1"
          step="1"
          class="mt-1.5 block w-28 rounded-xl border border-stone-200 bg-store-cream px-3 py-2 text-store-ink outline-none focus:border-store-accent focus:ring-2 focus:ring-store-accent dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
          @input="onQtyInput"
        />
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-900 dark:hover:bg-stone-200"
        :disabled="!canAddToCart"
        @click="onAddToCart"
      >
        <IconCart class="h-5 w-5" />
        {{ $t('cart.addToCart') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Swal from 'sweetalert2'
import { usePurchasesStore } from '@/stores/purchases'
import { useCartStore } from '@/stores/cart'
import { features } from '@/shared/config/features'
import type { ApiError } from '@/shared/services/apiClient'
import IconCart from '@/shared/components/icons/IconCart.vue'
import IconShoppingBag from '@/shared/components/icons/IconShoppingBag.vue'

const props = defineProps<{
  productId: string
  availableStock: number | null
  productName: string
  productSku: string
  unitPrice: number
  quantity: number
}>()

const emit = defineEmits<{
  'update:quantity': [value: number]
  purchased: []
}>()

const { t } = useI18n()
const purchases = usePurchasesStore()
const cart = useCartStore()

const canBuy = computed(() => {
  if (purchases.submitting || props.quantity < 1) return false
  if (props.availableStock === null) return false
  return props.quantity <= props.availableStock
})

const canAddToCart = computed(() => {
  if (props.quantity < 1) return false
  if (props.availableStock === null) return false
  return props.quantity <= props.availableStock
})

watch(
  () => props.productId,
  () => {
    purchases.resetFeedback()
    emit('update:quantity', 1)
  },
)

function onQtyInput(e: Event) {
  const v = Number((e.target as HTMLInputElement).value)
  emit('update:quantity', Number.isFinite(v) ? v : 1)
  if (props.availableStock !== null && v > props.availableStock) {
    void Swal.fire({
      icon: 'warning',
      title: t('purchase.noStockTitle'),
      text: t('purchase.noStockDetail', { available: props.availableStock }),
    })
  }
}

function onAddToCart() {
  if (props.availableStock !== null && props.quantity > props.availableStock) {
    void Swal.fire({
      icon: 'warning',
      title: t('purchase.noStockTitle'),
      text: t('purchase.noStockDetail', { available: props.availableStock }),
    })
    return
  }
  cart.addLine({
    productId: props.productId,
    name: props.productName,
    sku: props.productSku,
    unitPrice: props.unitPrice,
    quantity: props.quantity,
  })
  void Swal.fire({ icon: 'success', title: t('cart.added'), timer: 1600, showConfirmButton: false })
}

async function onPurchase() {
  if (props.availableStock !== null && props.quantity > props.availableStock) {
    await Swal.fire({
      icon: 'warning',
      title: t('purchase.noStockTitle'),
      text: t('purchase.noStockDetail', { available: props.availableStock }),
    })
    return
  }
  purchases.resetFeedback()
  await Swal.fire({
    title: t('purchase.processing'),
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  })
  try {
    const parsed = await purchases.purchase(props.productId, props.quantity)
    Swal.close()
    const text =
      parsed != null
        ? t('purchase.successDetail', {
            qty: parsed.quantity,
            after: parsed.availableAfter,
          })
        : t('purchase.successGeneric')
    await Swal.fire({ icon: 'success', title: t('purchase.successTitle'), text })
    emit('purchased')
  } catch (e) {
    Swal.close()
    const n = (e as ApiError).normalized
    const isStock = n?.code === 'INSUFFICIENT_STOCK' || n?.status === 409
    await Swal.fire({
      icon: 'error',
      title: isStock ? t('purchase.noStockTitle') : t('purchase.errorTitle'),
      text: n?.message ?? t('purchase.errorGeneric'),
    })
  }
}
</script>
