<template>
  <div class="mx-auto max-w-md py-12">
    <div
      class="rounded-2xl border border-stone-200/90 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900 dark:shadow-card-dark"
    >
      <h1 class="text-xl font-bold text-store-ink dark:text-white">{{ $t('admin.loginTitle') }}</h1>
      <p class="mt-2 text-sm text-stone-600 dark:text-slate-400">{{ $t('admin.loginHint') }}</p>
      <div class="mt-6 space-y-4">
        <div>
          <label class="text-xs font-semibold uppercase text-stone-500" for="adm-user">{{
            $t('admin.user')
          }}</label>
          <input
            id="adm-user"
            v-model="user"
            type="text"
            autocomplete="username"
            class="mt-1 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
          />
        </div>
        <div>
          <label class="text-xs font-semibold uppercase text-stone-500" for="adm-pass">{{
            $t('admin.password')
          }}</label>
          <input
            id="adm-pass"
            v-model="pass"
            type="password"
            autocomplete="current-password"
            class="mt-1 w-full rounded-xl border border-stone-200 bg-store-cream px-3 py-2 dark:border-slate-600 dark:bg-slate-950"
            @keyup.enter="submit"
          />
        </div>
        <button
          type="button"
          class="w-full rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
          @click="submit"
        >
          {{ $t('admin.enter') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Swal from 'sweetalert2'
import { useAdminSessionStore } from '@/stores/adminSession'

const { t } = useI18n()
const admin = useAdminSessionStore()
const router = useRouter()
const route = useRoute()
const user = ref('')
const pass = ref('')

async function submit() {
  if (admin.login(user.value, pass.value)) {
    const r = (route.query.redirect as string) || '/admin'
    await router.push(r)
    return
  }
  await Swal.fire({
    icon: 'error',
    title: t('admin.badCredentials'),
    text: t('admin.tryAgain'),
  })
}
</script>
