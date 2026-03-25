/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_DEFAULT_LOCALE?: string
  readonly VITE_FEATURE_PURCHASES?: string
  readonly VITE_INTERNAL_API_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
