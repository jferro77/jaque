/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** URL pública del código fuente (GPL-3.0). */
  readonly VITE_SOURCE_URL?: string
}

declare module 'virtual:lesson-index' {
  const index: (import('./content/lessons').LessonMeta & { titles?: Record<string, string> })[]
  export default index
}

/** Versión de la app (package.json + fecha del build), para los informes de errores. */
declare const __APP_VERSION__: string
