/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string
  readonly VITE_APP_PRODUCTION?: string
  readonly VITE_APP_BASE_URL?: string
  readonly VITE_APP_LOGO_URL?: string
  readonly VITE_API_DEFAULT_URL?: string
  readonly VITE_OAUTH_ISSUER?: string
  readonly VITE_LOCALIZATION_DEFAULT_RESOURCE_NAME?: string
}

declare module 'virtual:uno.css'

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<Record<string, never>, Record<string, never>, any>
  export default component
}
