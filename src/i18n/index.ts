import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import es from './locales/es.json'

const locale =
  import.meta.env.VITE_DEFAULT_LOCALE ||
  (typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'en')

export default createI18n({
  legacy: false,
  globalInjection: true,
  locale: locale === 'es' ? 'es' : 'en',
  fallbackLocale: 'en',
  messages: { en, es },
})
