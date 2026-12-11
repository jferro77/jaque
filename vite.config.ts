/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Se registra en `main.tsx` solo en la web: en la app nativa el SW serviría una versión antigua.
      injectRegister: false,
      workbox: {
        // El motor (≈1,9 MB) va en el precache para analizar sin conexión.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm,webmanifest}'],
        globIgnores: ['data/**'],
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
            },
          },
        ],
      },
      manifest: {
        name: 'Jaque — Aprende ajedrez',
        short_name: 'Jaque',
        description: 'Aprende y mejora en ajedrez cada día.',
        lang: 'es',
        theme_color: '#2f43d0',
        background_color: '#f2f3f8',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
