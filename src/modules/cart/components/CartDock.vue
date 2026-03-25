<template>
  <div>
    <button
      type="button"
      class="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-store-accent text-white shadow-lg ring-2 ring-white/30 transition hover:bg-store-accenthover dark:ring-slate-900"
      :aria-label="$t('cart.open')"
      @click="cart.openCheckout()"
    >
      <IconCart class="h-7 w-7" />
      <span
        v-if="cart.totalUnits > 0"
        class="absolute -right-1 -top-1 flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-stone-900 px-1 text-xs text-white dark:bg-white dark:text-slate-900"
      >
        {{ cart.totalUnits }}
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="cart.checkoutOpen"
        class="fixed inset-0 z-[60] flex items-end justify-end bg-black/40 p-4 sm:items-center sm:justify-center"
        role="dialog"
        aria-modal="true"
        @click.self="cart.closeCheckout()"
      >
        <div
          class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          @click.stop
        >
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold text-store-ink dark:text-white">{{ $t('cart.title') }}</h2>
            <button
              type="button"
              class="rounded-lg p-1 text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-slate-800 dark:hover:text-white"
              :aria-label="$t('cart.close')"
              @click="cart.closeCheckout()"
            >
              <IconXMark />
            </button>
          </div>

          <p v-if="cart.lines.length === 0" class="mt-4 text-sm text-stone-500">
            {{ $t('cart.empty') }}
          </p>

          <ul v-else class="mt-4 space-y-3">
            <li
              v-for="line in cart.lines"
              :key="line.productId"
              class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-store-cream/80 p-3 dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div>
                <p class="font-medium text-store-ink dark:text-white">{{ line.name }}</p>
                <p class="text-xs text-stone-500">{{ line.sku }} × {{ line.quantity }}</p>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-store-accent">{{
                  formatMoney(line.unitPrice * line.quantity)
                }}</span>
                <button
                  type="button"
                  class="text-xs text-red-600"
                  @click="cart.removeLine(line.productId)"
                >
                  {{ $t('cart.remove') }}
                </button>
              </div>
            </li>
          </ul>

          <div v-if="cart.lines.length" class="mt-4 border-t border-stone-200 pt-4 dark:border-slate-700">
            <p class="flex justify-between text-sm">
              <span>{{ $t('cart.subtotal') }}</span>
              <span class="font-semibold">{{ formatMoney(cart.subtotal) }}</span>
            </p>
            <p class="mt-1 flex justify-between text-xs text-stone-500">
              <span>{{ $t('cart.fakeTax') }}</span>
              <span>{{ formatMoney(fakeTax) }}</span>
            </p>
            <p class="mt-2 flex justify-between font-bold text-store-ink dark:text-white">
              <span>{{ $t('cart.total') }}</span>
              <span>{{ formatMoney(cart.subtotal + fakeTax) }}</span>
            </p>
          </div>

          <div
            v-if="cart.lines.length"
            class="mt-6 rounded-xl border border-dashed border-store-accent/40 bg-amber-50/50 p-4 dark:bg-amber-950/20"
          >
            <p class="text-xs font-semibold uppercase tracking-wide text-store-accent">
              {{ $t('cart.fakeGateway') }}
            </p>
            <input
              v-model="cardName"
              type="text"
              class="mt-2 w-full rounded-lg border border-stone-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
              :placeholder="$t('cart.cardName')"
            />
            <input
              v-model="cardNumber"
              type="text"
              class="mt-2 w-full rounded-lg border border-stone-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
              placeholder="4242 4242 4242 4242"
            />
            <div class="mt-2 flex gap-2">
              <input
                v-model="cardExpiry"
                type="text"
                class="w-1/2 rounded-lg border border-stone-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
                placeholder="MM/YY"
              />
              <input
                v-model="cardCvc"
                type="text"
                class="w-1/2 rounded-lg border border-stone-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
                placeholder="CVC"
              />
            </div>
            <button
              type="button"
              class="mt-4 w-full rounded-xl bg-store-sage py-3 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="paying"
              @click="fakePay"
            >
              {{ paying ? $t('cart.paying') : $t('cart.payDemo') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Swal from 'sweetalert2'
import { useCartStore } from '@/stores/cart'
import { usePurchasesStore } from '@/stores/purchases'
import type { ApiError } from '@/shared/services/apiClient'
import IconCart from '@/shared/components/icons/IconCart.vue'
import IconXMark from '@/shared/components/icons/IconXMark.vue'

const { locale, t } = useI18n()
const cart = useCartStore()
const purchases = usePurchasesStore()

const cardName = ref('Demo Shopper')
const cardNumber = ref('')
const cardExpiry = ref('')
const cardCvc = ref('')
const paying = ref(false)

const fakeTax = computed(() => Math.round(cart.subtotal * 0.08 * 100) / 100)

function formatMoney(n: number) {
  return new Intl.NumberFormat(locale.value === 'es' ? 'es-ES' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(n)
}

async function fakePay() {
  if (!cardNumber.value.trim() || cardNumber.value.replace(/\s/g, '').length < 12) {
    await Swal.fire({ icon: 'warning', title: t('cart.invalidCard') })
    return
  }
  paying.value = true
  await Swal.fire({
    title: t('cart.authorizing'),
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  })
  const lines = [...cart.lines]
  const errors: string[] = []
  const oks: string[] = []
  for (const line of lines) {
    try {
      const parsed = await purchases.purchase(line.productId, line.quantity)
      if (parsed) {
        oks.push(
          t('cart.lineOk', {
            name: line.name,
            qty: parsed.quantity,
            after: parsed.availableAfter,
          }),
        )
      } else {
        oks.push(line.name)
      }
    } catch (e) {
      const n = (e as ApiError).normalized
      errors.push(`${line.name}: ${n?.message ?? 'Error'}`)
    }
  }
  paying.value = false
  Swal.close()
  if (errors.length === 0) {
    cart.clear()
    cart.closeCheckout()
    await Swal.fire({
      icon: 'success',
      title: t('cart.allPaid'),
      html: `<ul style="text-align:left;font-size:14px">${oks.map((x) => `<li>${x}</li>`).join('')}</ul>`,
    })
  } else {
    await Swal.fire({
      icon: 'warning',
      title: t('cart.partialTitle'),
      html: `<p>${t('cart.partialIntro')}</p><ul style="text-align:left">${errors.map((x) => `<li>${x}</li>`).join('')}</ul>`,
    })
  }
}
</script>
