/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, type Plugin } from 'vite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * `virtual:lesson-index`: índice ligero de las lecciones (sin los pasos). La lista, el plan y los informes
 * solo necesitan título y metadatos; cada lección completa se carga al abrirla (src/content/lessons.ts).
 */
function lessonIndex(): Plugin {
  const id = 'virtual:lesson-index'
  const dir = join(import.meta.dirname, 'src/content/lessons')
  return {
    name: 'jaque-lesson-index',
    resolveId: (s) => (s === id ? '\0' + id : undefined),
    load(s) {
      if (s !== '\0' + id) return
      this.addWatchFile(dir)
      const index = readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => {
          this.addWatchFile(join(dir, f))
          const l = JSON.parse(readFileSync(join(dir, f), 'utf8'))
          return { id: l.id, title: l.title, level: l.level, pillar: l.pillar, summary: l.summary, puzzleThemes: l.puzzleThemes }
        })
        .sort((a, b) => a.id.localeCompare(b.id))
      return `export default ${JSON.stringify(index)}`
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    lessonIndex(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Se registra en `main.tsx` solo en la web: en la app nativa el SW serviría una versión antigua.
      injectRegister: false,
      workbox: {
        // El motor (≈1,9 MB) va en el precache para analizar sin conexión.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm,webmanifest}'],
        // La fuente vietnamita no se usa en español: el navegador la bajaría solo si hiciera falta (unicode-range).
        // 404.html solo lo usa el hosting para rutas que no existen.
        globIgnores: ['data/**', '**/*-vietnamese-*', '404.html'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // Notificaciones: push, sincronización periódica y toque en el aviso (Fase 6).
        importScripts: ['notify-sw.js'],
        runtimeCaching: [
          {
            // Puzzles y aperturas: se cachean al usarlos y se actualizan en segundo plano.
            urlPattern: ({ url }) => url.pathname.includes('/data/') && url.pathname.endsWith('.json'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'jaque-data',
              expiration: { maxEntries: 40 },
              // Solo respuestas buenas y que sean JSON: ni errores ni la página HTML de un fichero que no existe.
              cacheableResponse: { statuses: [200] },
              plugins: [
                {
                  cacheWillUpdate: async ({ response }) =>
                    /json/i.test(response.headers.get('content-type') ?? '') ? response : null,
                },
              ],
            },
          },
        ],
      },
      manifest: {
        name: 'Jaque — Aprende ajedrez',
        short_name: 'Jaque',
        description: 'Aprende y mejora en ajedrez cada día.',
        lang: 'es',
        theme_color: '#151822',
        background_color: '#151822',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
