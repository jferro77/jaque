/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, type Plugin } from 'vite'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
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
      const translated = readdirSync(join(dir, '..'))
        .filter((d) => d.startsWith('lessons-'))
        .map((d) => d.slice('lessons-'.length))
      const index = readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => {
          this.addWatchFile(join(dir, f))
          const l = JSON.parse(readFileSync(join(dir, f), 'utf8'))
          // Títulos traducidos (src/content/lessons-<idioma>/<id>.json, Fase 6d).
          const titles: Record<string, string> = {}
          for (const lang of translated) {
            const tr = join(dir + '-' + lang, f)
            if (!existsSync(tr)) continue
            this.addWatchFile(tr)
            titles[lang] = JSON.parse(readFileSync(tr, 'utf8')).title
          }
          // Prácticas jugables (NEW-002): la pestaña «Prácticas» las lista sin cargar cada lección.
          const practices = (l.steps as { type: string; goal?: string; side?: string; fen?: string; maxMoves?: number }[]).flatMap((s, step) =>
            s.type === 'play' ? [{ step, goal: s.goal, side: s.side, fen: s.fen, ...(s.maxMoves !== undefined && { maxMoves: s.maxMoves }) }] : [],
          )
          return {
            id: l.id,
            title: l.title,
            ...(Object.keys(titles).length && { titles }),
            level: l.level,
            pillar: l.pillar,
            puzzleThemes: l.puzzleThemes,
            ...(practices.length && { practices }),
          }
        })
        .sort((a, b) => a.id.localeCompare(b.id))
      // El resumen no va: solo lo enseña la portada de la lección, que ya tiene la lección completa.
      return `export default ${JSON.stringify(index)}`
    },
  }
}

/**
 * La app (App.tsx) se importa después de cargar el idioma, así que el navegador no la descubría hasta ejecutar el
 * primer script: una vuelta más al servidor (se nota en el móvil). Esto la pide a la vez que el resto.
 */
function preloadApp(): Plugin {
  return {
    name: 'jaque-preload-app',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle, chunk }) {
        if (!bundle || !chunk) return
        const app = Object.values(bundle).find((c) => c.type === 'chunk' && c.facadeModuleId?.replaceAll('\\', '/').endsWith('/src/App.tsx'))
        if (!app) return this.error('jaque-preload-app: no se encuentra el trozo de App.tsx')
        const files = new Set<string>()
        const add = (file: string, to: Set<string>) => {
          const c = bundle[file]
          if (to.has(file) || c?.type !== 'chunk') return
          to.add(file)
          c.imports.forEach((f) => add(f, to))
        }
        // Lo que ya precarga Vite (el arranque) no se repite.
        const entry = new Set<string>()
        add(chunk.fileName, entry)
        add(app.fileName, files)
        return [...files]
          .filter((f) => !entry.has(f))
          .map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `/${f}` }, injectTo: 'head' as const }))
      },
    },
  }
}

const pkg = JSON.parse(readFileSync(join(import.meta.dirname, 'package.json'), 'utf8')) as { version: string }

export default defineConfig({
  define: {
    // Versión para los informes de errores (src/lib/errorReport.ts): package.json + fecha del build.
    __APP_VERSION__: JSON.stringify(`${pkg.version}+${new Date().toISOString().slice(0, 10)}`),
  },
  plugins: [
    react(),
    lessonIndex(),
    preloadApp(),
    tailwindcss(),
    VitePWA({
      // Con aviso («Hay una versión nueva»): con autoUpdate la página se recargaba sola en mitad de un reto (M-16).
      registerType: 'prompt',
      // Se registra en `main.tsx` solo en la web: en la app nativa el SW serviría una versión antigua.
      injectRegister: false,
      // Los iconos grandes del manifiesto solo sirven para instalar: fuera del precache (ver globIgnores).
      includeManifestIcons: false,
      workbox: {
        // La primera instalación controla ya la página (sin recargar); las actualizaciones esperan al «Actualizar».
        clientsClaim: true,
        // Precache = solo el armazón (≈2 MB, ~0,8 comprimido): HTML, CSS, fuentes latinas, dibujos, JS de las vistas e iconos pequeños.
        // Lecciones, motor, repertorios, Supabase y las otras fuentes se guardan al usarlos (runtimeCaching)
        // o todos de golpe con «Descargar todo para usar sin conexión» (Cuenta).
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        globIgnores: [
          'data/**',
          'engine/**',
          'maia/**',
          // Un trozo por lección: N1-TAC-03-<hash>.js
          'assets/N[0-9]-*.js',
          'assets/repertoireData-*.js',
          // Una guía de apertura con sus frecuencias, y su inglés: guia-danes-<hash>.js, guia-en-danes-<hash>.js
          'assets/guia-*.js',
          'assets/supabase-*.js',
          // Solo las fuentes latinas: las demás las pide el navegador si hacen falta (unicode-range).
          'assets/*-{latin-ext,cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,thai}-*.woff2',
          // Iconos grandes del manifiesto: solo sirven para instalar.
          'pwa-512.png',
          'pwa-maskable-512.png',
          // 404.html solo lo usa el hosting para rutas que no existen.
          '404.html',
        ],
        runtimeCaching: [
          {
            // Trozos con hash en el nombre (lecciones, repertorios, Supabase, fuentes): no cambian nunca.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/assets/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'jaque-assets',
              expiration: { maxEntries: 400, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Motor (Stockfish, ≈1,9 MB): se guarda la primera vez que se analiza.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/engine/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'jaque-engine',
              expiration: { maxEntries: 4 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // NEW-014: redes del rival «humano» (Maia-1, ≈1,3 MB cada una): se guardan al usarlas o con «Descargar todo».
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/maia/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'jaque-maia',
              expiration: { maxEntries: 6 },
              cacheableResponse: { statuses: [200] },
              // Nunca la página HTML de un fichero que no existe: se quedaría guardada en lugar de la red.
              plugins: [
                {
                  cacheWillUpdate: async ({ response }) =>
                    /html/i.test(response.headers.get('content-type') ?? '') ? null : response,
                },
              ],
            },
          },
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
        theme_color: '#07060f',
        background_color: '#07060f',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        // React y Dexie cambian poco: en su propio trozo siguen en caché entre versiones de la app.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'dexie', test: /node_modules[\\/]dexie[\\/]/ },
            // Se carga con import() (src/lib/supabase.ts); el nombre fijo deja sacarlo del precache.
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
            // Cada guía de apertura, en un trozo con nombre propio (fuera del precache: se guarda al abrirla).
            {
              debugName: 'guias',
              name: (id: string) => id.replace(/^.*[\\/]content[\\/]guides?(-en)?(?:-stats)?[\\/](.+)\.json.*$/, 'guia$1-$2'),
              test: /[\\/]src[\\/]content[\\/]guides?(-en|-stats)?[\\/].+\.json/,
            },
          ],
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
