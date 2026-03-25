import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface CartLine {
  productId: string
  name: string
  sku: string
  unitPrice: number
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  const lines = ref<CartLine[]>([])
  const checkoutOpen = ref(false)

  const totalUnits = computed(() => lines.value.reduce((s, l) => s + l.quantity, 0))
  const subtotal = computed(() =>
    lines.value.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
  )

  function addLine(payload: Omit<CartLine, 'quantity'> & { quantity?: number }) {
    const qty = Math.max(1, Math.floor(payload.quantity ?? 1))
    const existing = lines.value.find((l) => l.productId === payload.productId)
    if (existing) {
      existing.quantity += qty
    } else {
      lines.value.push({
        productId: payload.productId,
        name: payload.name,
        sku: payload.sku,
        unitPrice: payload.unitPrice,
        quantity: qty,
      })
    }
  }

  function setQuantity(productId: string, quantity: number) {
    const q = Math.floor(quantity)
    const line = lines.value.find((l) => l.productId === productId)
    if (!line) return
    if (q < 1) {
      removeLine(productId)
      return
    }
    line.quantity = q
  }

  function removeLine(productId: string) {
    lines.value = lines.value.filter((l) => l.productId !== productId)
  }

  function clear() {
    lines.value = []
  }

  function openCheckout() {
    checkoutOpen.value = true
  }

  function closeCheckout() {
    checkoutOpen.value = false
  }

  return {
    lines,
    checkoutOpen,
    totalUnits,
    subtotal,
    addLine,
    setQuantity,
    removeLine,
    clear,
    openCheckout,
    closeCheckout,
  }
})
