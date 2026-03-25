<template>
  <div class="min-h-screen bg-gradient-to-br from-store-cream via-white to-amber-50/80 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
    <div class="mx-auto grid min-h-screen max-w-5xl lg:grid-cols-2">
      <div
        class="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-end lg:p-12"
        aria-hidden="true"
      >
        <div
          class="absolute inset-0 bg-gradient-to-br from-stone-900 via-store-accent to-amber-900"
        />
        <div
          class="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        />
        <div class="relative z-10 text-white">
          <p class="text-sm font-medium uppercase tracking-[0.2em] text-white/70">
            {{ $t('app.title') }}
          </p>
          <p class="mt-4 text-3xl font-bold leading-tight">{{ $t('auth.welcomeHeadline') }}</p>
          <p class="mt-3 max-w-sm text-white/85">{{ $t('auth.welcomeSub') }}</p>
        </div>
      </div>

      <div class="flex flex-col justify-center px-4 py-12 sm:px-8">
        <div
          class="mx-auto w-full max-w-md rounded-2xl border border-stone-200/90 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark"
        >
          <h1 class="text-2xl font-bold text-store-ink dark:text-white">{{ $t('app.login') }}</h1>
          <p class="mt-2 text-sm text-stone-600 dark:text-slate-400">
            {{ $t('auth.hint') }}
          </p>
          <p class="mt-2 text-xs text-stone-500 dark:text-slate-500">
            {{ $t('auth.docsHint') }}
          </p>
          <label class="mt-6 block text-xs font-semibold uppercase tracking-wide text-stone-500" for="jwt-input">{{
            $t('auth.tokenLabel')
          }}</label>
          <textarea
            id="jwt-input"
            v-model="raw"
            rows="5"
            class="mt-2 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2.5 font-mono text-sm text-store-ink outline-none ring-store-accent focus:border-store-accent focus:ring-2 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            type="button"
            class="mt-5 w-full rounded-xl bg-store-accent py-3 text-sm font-semibold text-white shadow-md transition hover:bg-store-accenthover focus:outline-none focus:ring-2 focus:ring-store-accent focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            @click="submit"
          >
            {{ $t('auth.submit') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const raw = ref('')

function submit() {
  if (!raw.value.trim()) {
    alert(t('auth.required'))
    return
  }
  auth.setToken(raw.value)
  const redirect = (route.query.redirect as string) || '/products'
  router.push(redirect)
}
</script>
