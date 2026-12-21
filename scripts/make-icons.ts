// Genera todos los iconos a partir de las imágenes maestras de assets/logo/ (las genera scripts/build-logo.ts:
// rey de neón naranja sobre noche violeta).
//   icon.png        icono normal; el rey ocupa el 64 % del alto y cabe entero en el círculo seguro de la PWA y Android
//   icon-small.png  más cerca, para favicon y logo dentro de la app
//   splash.png      pantalla de carga
// Uso: node scripts/make-icons.ts && npx capacitor-assets generate --android
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { Resvg } from '@resvg/resvg-js'

const L = 'assets/logo'
const rounded = (size: number) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * 0.22}"/></svg>`)
async function icon(src: string, size: number, file: string, round = false) {
  let img = sharp(`${L}/${src}`).resize(size, size, { kernel: 'lanczos3' })
  if (round) img = img.composite([{ input: rounded(size), blend: 'dest-in' }])
  await img.png().toFile(file)
  console.log(file)
}

// Web y PWA
await icon('icon.png', 192, 'public/pwa-192.png', true)
await icon('icon.png', 512, 'public/pwa-512.png', true)
await icon('icon.png', 512, 'public/pwa-maskable-512.png')
await icon('icon.png', 180, 'public/apple-touch-icon.png')
await icon('icon-small.png', 64, 'public/favicon.png', true)
await icon('icon-small.png', 128, 'src/ui/logo.png', true)

// Android (entrada de capacitor-assets)
mkdirSync('assets', { recursive: true })
await icon('icon.png', 1024, 'assets/icon-only.png')
await icon('icon.png', 1024, 'assets/icon-foreground.png')
await sharp(`${L}/icon.png`).resize(1, 1).resize(1024, 1024, { kernel: 'nearest' }).png().toFile('assets/icon-background.png')
await sharp(`${L}/splash.png`).png().toFile('assets/splash.png')
await sharp(`${L}/splash.png`).png().toFile('assets/splash-dark.png')

// Icono pequeño de las notificaciones: el rey del logo, en blanco sobre transparente (24 dp).
const stat = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="#fff">
<rect x="44" y="6" width="8" height="20" rx="2"/><rect x="37" y="12" width="22" height="8" rx="2"/>
<path d="M27 32C27 25 69 25 69 32L63 60H33Z"/><rect x="30" y="63" width="36" height="7" rx="3.5"/>
<path d="M35 73H61L67 84H29Z"/><rect x="22" y="85" width="52" height="9" rx="4"/></g></svg>`
if (existsSync('android/app/src/main/res')) {
  for (const [dpi, px] of [['mdpi', 24], ['hdpi', 36], ['xhdpi', 48], ['xxhdpi', 72], ['xxxhdpi', 96]] as const) {
    const dir = `android/app/src/main/res/drawable-${dpi}`
    mkdirSync(dir, { recursive: true })
    writeFileSync(`${dir}/ic_stat_jaque.png`, new Resvg(stat, { fitTo: { mode: 'width', value: px } }).render().asPng())
  }
}
