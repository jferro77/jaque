// Genera todos los iconos a partir de las imágenes maestras de assets/logo/ (hechas a partir de la ilustración
// elegida: lupa, piezas, flecha y «!!» sobre melocotón; las originales en naranja, en assets/logo/original-naranja/).
//   icon.png        icono normal (el dibujo llega al 90 % del radio)
//   icon-padded.png con más margen: maskable de la PWA y primer plano adaptativo de Android
//   splash.png      pantalla de carga
//   icon-small.svg  variante simplificada (solo el caballo) para favicon y logo dentro de la app
// Uso: node scripts/make-icons.ts && npx capacitor-assets generate --android
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { Resvg } from '@resvg/resvg-js'

const L = 'assets/logo'
const rounded = (size: number) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * 0.22}"/></svg>`)
// El dibujo de icon-padded.png se amplía un poco (recorte centrado): con el margen del icono adaptativo de
// Android se veía demasiado pequeño. Con 1,12 la punta de la flecha sigue dentro del círculo de las máscaras.
const PADDED_ZOOM = 1.12
async function icon(src: string, size: number, file: string, round = false) {
  let img = sharp(`${L}/${src}`)
  if (src === 'icon-padded.png') {
    const crop = Math.round(1024 / PADDED_ZOOM)
    const off = Math.round((1024 - crop) / 2)
    img = sharp(await img.extract({ left: off, top: off, width: crop, height: crop }).toBuffer())
  }
  img = img.resize(size, size, { kernel: 'lanczos3' })
  if (round) img = img.composite([{ input: rounded(size), blend: 'dest-in' }])
  await img.png().toFile(file)
  console.log(file)
}

// Web y PWA
await icon('icon.png', 192, 'public/pwa-192.png', true)
await icon('icon.png', 512, 'public/pwa-512.png', true)
await icon('icon-padded.png', 512, 'public/pwa-maskable-512.png')
await icon('icon.png', 180, 'public/apple-touch-icon.png')
// Logo dentro de la app y favicon: a 16–34 px el dibujo completo es un borrón, así que usan la variante simplificada.
const small = readFileSync(`${L}/icon-small.svg`, 'utf8')
for (const [size, file] of [[64, 'public/favicon.png'], [128, 'src/ui/logo.png']] as const) {
  writeFileSync(file, new Resvg(small, { fitTo: { mode: 'width', value: size } }).render().asPng())
  console.log(file)
}

// Android (entrada de capacitor-assets)
mkdirSync('assets', { recursive: true })
await icon('icon.png', 1024, 'assets/icon-only.png')
await icon('icon-padded.png', 1024, 'assets/icon-foreground.png')
await sharp(`${L}/icon-padded.png`).resize(1, 1).resize(1024, 1024, { kernel: 'nearest' }).png().toFile('assets/icon-background.png')
await sharp(`${L}/splash.png`).png().toFile('assets/splash.png')
await sharp(`${L}/splash.png`).png().toFile('assets/splash-dark.png')

// Icono pequeño de las notificaciones: lupa con flecha que sube, en blanco sobre transparente (24 dp).
const stat = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">
<circle cx="40" cy="40" r="27" stroke-width="9"/><path d="M60 60L84 84" stroke-width="12"/><path d="M26 50L36 38L44 45L56 30" stroke-width="7"/></g>
<path d="M50 26L60 24L58 34Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`
if (existsSync('android/app/src/main/res')) {
  for (const [dpi, px] of [['mdpi', 24], ['hdpi', 36], ['xhdpi', 48], ['xxhdpi', 72], ['xxxhdpi', 96]] as const) {
    const dir = `android/app/src/main/res/drawable-${dpi}`
    mkdirSync(dir, { recursive: true })
    writeFileSync(`${dir}/ic_stat_jaque.png`, new Resvg(stat, { fitTo: { mode: 'width', value: px } }).render().asPng())
  }
}
