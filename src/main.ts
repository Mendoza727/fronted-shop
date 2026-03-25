import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '@/app/App.vue'
import router from '@/router'
import i18n from '@/i18n'
import { useUiStore } from '@/stores/ui'
import '@/assets/main.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
useUiStore().initTheme()
app.use(i18n)
app.use(router)
app.mount('#app')
