import { defineConfig, devices } from '@playwright/test'

/**
 * Tests E2E (npm run e2e): compila la app en modo local (sin Supabase: variables vacías) en dist-e2e/ y la
 * sirve con vite preview. Cada test empieza con el navegador vacío (sin progreso ni introducción hecha).
 */
const PORT = 4174
const LOCAL_ENV = { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '', VITE_SUPABASE_ANON_KEY: '', VITE_VAPID_PUBLIC_KEY: '' }

/** Servidor de desarrollo con un Supabase inventado (e2e/friends.spec.ts responde por él). */
export const FRIENDS_PORT = 4175

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices['Desktop Chrome'],
    locale: 'es-ES',
    // Sin service worker: cada test parte de cero y no se cuelan versiones viejas en caché.
    serviceWorkers: 'block',
  },
  webServer: [{
    command: `npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    timeout: 300_000,
    reuseExistingServer: false,
    env: LOCAL_ENV,
  }, {
    command: `npx vite --port ${FRIENDS_PORT} --strictPort`,
    url: `http://localhost:${FRIENDS_PORT}`,
    timeout: 120_000,
    reuseExistingServer: false,
    env: { ...LOCAL_ENV, VITE_SUPABASE_URL: 'http://127.0.0.1:54999', VITE_SUPABASE_PUBLISHABLE_KEY: 'prueba' },
  }],
})
