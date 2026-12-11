// Genera los iconos de la PWA a partir del logotipo (src/ui/logoArt.ts)
// y los de la app Android. Uso: node scripts/make-icons.ts && npx capacitor-assets generate --android
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import { LOGO_BG, LOGO_DEFS, LOGO_MARK, LOGO_SILHOUETTE, LOGO_SVG } from '../src/ui/logoArt.ts'

const mark = LOGO_MARK
const svgOf = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${LOGO_DEFS}${body}</svg>`
const scaled = (s: number) => `<g transform="translate(256 256) scale(${s}) translate(-256 -256)">${mark}</g>`

/** Icono normal: esquinas redondeadas. */
const rounded = LOGO_SVG
/** Maskable / Apple: fondo a sangre y la marca dentro de la zona segura (80 %). */
const full = svgOf(`${LOGO_BG}${scaled(0.8)}`)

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
mkdirSync('assets', { recursive: true })
png(full, 1024, 'assets/icon-only.png')
// Icono adaptativo: el primer plano debe caber en el 66 % central (zona segura de Android).
png(svgOf(scaled(0.6)), 1024, 'assets/icon-foreground.png')
png(svgOf(LOGO_BG), 1024, 'assets/icon-background.png')
const splash = svgOf(`${LOGO_BG}${scaled(0.3)}`)
png(splash, 2732, 'assets/splash.png')
png(splash, 2732, 'assets/splash-dark.png')

// Icono pequeño de las notificaciones: silueta blanca sobre transparente (24 dp).
const stat = svgOf(`<g fill="#fff" transform="translate(256 262) scale(1.12) translate(-256 -262)">${LOGO_SILHOUETTE}</g>`)
if (existsSync('android/app/src/main/res')) {
  for (const [dpi, px] of [['mdpi', 24], ['hdpi', 36], ['xhdpi', 48], ['xxhdpi', 72], ['xxxhdpi', 96]] as const) {
    const dir = `android/app/src/main/res/drawable-${dpi}`
    mkdirSync(dir, { recursive: true })
    png(stat, px, `${dir}/ic_stat_jaque.png`)
  }
}
