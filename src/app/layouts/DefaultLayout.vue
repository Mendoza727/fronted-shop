<template>
  <div class="min-h-screen flex flex-col bg-store-cream dark:bg-slate-950">
    <header
      class="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90"
      role="banner"
    >
      <div
        class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5"
      >
        <div class="flex items-center gap-3">
          <RouterLink
            :to="{ name: 'products' }"
            class="flex items-center gap-2 rounded-lg outline-none ring-store-accent focus-visible:ring-2"
          >
            <span
              class="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-store-accent to-amber-700 text-sm font-bold text-white shadow-md"
              aria-hidden="true"
            >
              N
            </span>
            <span class="flex flex-col leading-tight">
              <span class="font-semibold text-store-ink dark:text-white">{{ $t('app.title') }}</span>
              <span class="hidden text-xs text-stone-500 dark:text-slate-400 sm:inline">{{
                $t('app.tagline')
              }}</span>
            </span>
          </RouterLink>
          <nav class="ml-2 flex items-center gap-1 sm:ml-4" aria-label="Main">
            <RouterLink
              :to="{ name: 'products' }"
              class="rounded-full px-3 py-1.5 text-sm text-stone-600 transition hover:bg-stone-100 hover:text-store-ink dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              active-class="!bg-stone-900 !text-white dark:!bg-white dark:!text-slate-900"
            >
              {{ $t('app.products') }}
            </RouterLink>
            <RouterLink
              :to="adminLink"
              class="rounded-full px-3 py-1.5 text-sm text-stone-600 transition hover:bg-stone-100 hover:text-store-ink dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {{ $t('app.admin') }}
            </RouterLink>
          </nav>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span v-if="!online" class="text-amber-700 text-sm dark:text-amber-400" role="status">
            {{ $t('app.offline') }}
          </span>
          <label class="sr-only" for="locale-select">{{ $t('app.language') }}</label>
          <select
            id="locale-select"
            v-model="locale"
            class="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm text-stone-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="en">EN</option>
            <option value="es">ES</option>
          </select>
          <button
            type="button"
            class="rounded-full border border-stone-200 px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            :aria-pressed="ui.dark"
            @click="ui.toggleDark()"
          >
            {{ ui.dark ? $t('app.themeLight') : $t('app.themeDark') }}
          </button>
          <button
            type="button"
            class="rounded-full bg-stone-900 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-stone-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            @click="logout"
          >
            {{ $t('app.logout') }}
          </button>
        </div>
      </div>
    </header>
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8" role="main">
      <ErrorBanner />
      <router-view />
    </main>
    <footer
      class="mt-auto border-t border-stone-200/80 bg-white/60 py-6 text-center text-sm text-stone-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500"
    >
      {{ $t('app.footer') }}
    </footer>

    <CartDock />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useAdminSessionStore } from '@/stores/adminSession'
import { useUiStore } from '@/stores/ui'
import { useOnline } from '@/shared/composables/useOnline'
import ErrorBanner from '@/shared/components/ErrorBanner.vue'
import CartDock from '@/modules/cart/components/CartDock.vue'

const router = useRouter()
const auth = useAuthStore()
const admin = useAdminSessionStore()
const ui = useUiStore()
const { locale } = useI18n({ useScope: 'global' })
const { online } = useOnline()

const adminLink = computed(() =>
  admin.isAdminLoggedIn ? { name: 'admin' } : { name: 'admin-login' },
)

function logout() {
  admin.logout()
  auth.logout()
  router.push({ name: 'login' })
}
</script>
