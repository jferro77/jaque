// Genera los iconos de la PWA a partir de la geometría del logotipo (src/ui/Logo.tsx).
// y los de la app Android. Uso: node scripts/make-icons.ts && npx capacitor-assets generate --android
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const KING =
  'M240 84h32v22h24v28h-24v28c48 6 84 42 84 88 0 18-6 34-14 44H170c-8-10-14-26-14-44 0-46 36-82 84-88v-28h-24v-28h24zM178 302h156a10 10 0 0 1 0 22H178a10 10 0 0 1 0-22zM194 334h124l20 62H174z'
const BASE = 'M164 400h184a14 14 0 0 1 14 14v8a14 14 0 0 1-14 14H164a14 14 0 0 1-14-14v-8a14 14 0 0 1 14-14z'
const mark = `<path d="${KING}" fill="#fff"/><path d="${BASE}" fill="#fff"/><circle cx="378" cy="138" r="40" fill="#ff6a4a"/>`

/** Icono normal: esquinas redondeadas. */
const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="120" fill="#2f43d0"/>${mark}</svg>`
/** Maskable / Apple: fondo a sangre y la marca dentro de la zona segura (80 %). */
const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#2f43d0"/><g transform="translate(256 264) scale(0.74) translate(-256 -264)">${mark}</g></svg>`

const png = (svg: string, size: number, file: string) => {
  writeFileSync(file, new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng())
  console.log(file)
}

writeFileSync('public/favicon.svg', rounded)
png(rounded, 192, 'public/pwa-192.png')
png(rounded, 512, 'public/pwa-512.png')
png(full, 512, 'public/pwa-maskable-512.png')
png(full, 180, 'public/apple-touch-icon.png')

// ---------- App Android (Capacitor) ----------
// `assets/` es la entrada de `npx capacitor-assets generate --android` (iconos adaptativos y splash).
const svg = (body: string, w = 512, h = 512) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`
const scaled = (s: number) => `<g transform="translate(256 264) scale(${s}) translate(-256 -264)">${mark}</g>`
mkdirSync('assets', { recursive: true })
png(full, 1024, 'assets/icon-only.png')
// Icono adaptativo: el primer plano debe caber en el 66 % central (zona segura de Android).
png(svg(scaled(0.6)), 1024, 'assets/icon-foreground.png')
png(svg('<rect width="512" height="512" fill="#2f43d0"/>'), 1024, 'assets/icon-background.png')
const splash = svg(`<rect width="512" height="512" fill="#2f43d0"/>${scaled(0.3)}`)
png(splash, 2732, 'assets/splash.png')
png(splash, 2732, 'assets/splash-dark.png')

// Icono pequeño de las notificaciones: silueta blanca sobre transparente (24 dp).
const stat = svg(`<g transform="translate(256 260) scale(1.05) translate(-256 -260)"><path d="${KING}" fill="#fff"/><path d="${BASE}" fill="#fff"/><circle cx="378" cy="138" r="40" fill="#fff"/></g>`)
if (existsSync('android/app/src/main/res')) {
  for (const [dpi, px] of [['mdpi', 24], ['hdpi', 36], ['xhdpi', 48], ['xxhdpi', 72], ['xxxhdpi', 96]] as const) {
    const dir = `android/app/src/main/res/drawable-${dpi}`
    mkdirSync(dir, { recursive: true })
    png(stat, px, `${dir}/ic_stat_jaque.png`)
  }
}
