// Genera las imágenes maestras del logo (rey de neón naranja sobre noche violeta) en assets/logo/ a partir de
// original-rey-neon.jpg, que viene con las esquinas redondeadas sobre blanco: se rellenan con el propio fondo para
// que cada plataforma recorte la forma. Después: node scripts/make-icons.ts && npx capacitor-assets generate --android
// Logos anteriores: assets/logo/original-lima/ y assets/logo/original-naranja/.
import sharp from 'sharp'

const L = 'assets/logo'
const N = 1024
const { data: src } = await sharp(`${L}/original-rey-neon.jpg`).resize(N, N).removeAlpha().raw().toBuffer({ resolveWithObject: true })

/** ¿Está dentro del cuadrado redondeado del original? (con margen, para no arrastrar el borde suavizado) */
const INSET = 10
const RADIUS = 200
function inside(x: number, y: number): boolean {
  const c = N / 2
  const dx = Math.abs(x - c)
  const dy = Math.abs(y - c)
  const half = c - INSET
  if (dx > half || dy > half) return false
  const ex = dx - (half - RADIUS)
  const ey = dy - (half - RADIUS)
  return ex <= 0 || ey <= 0 || Math.hypot(ex, ey) <= RADIUS
}

// Fuera de la forma: el color del punto más cercano hacia el centro que sí está dentro.
const full = Buffer.from(src)
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    let k = 1
    while (!inside(N / 2 + (x - N / 2) * k, N / 2 + (y - N / 2) * k)) k -= 0.002
    if (k === 1) continue
    const from = (Math.round(N / 2 + (y - N / 2) * k) * N + Math.round(N / 2 + (x - N / 2) * k)) * 3
    src.copy(full, (y * N + x) * 3, from, from + 3)
  }
const icon = await sharp(full, { raw: { width: N, height: N, channels: 3 } }).png().toBuffer()
await sharp(icon).toFile(`${L}/icon.png`)

// Interfaz y favicon (16–34 px): el mismo dibujo más cerca, para que el rey se distinga.
const crop = Math.round(N / 1.3)
const off = Math.round((N - crop) / 2)
await sharp(icon).extract({ left: off, top: off, width: crop, height: crop }).resize(N, N).png().toFile(`${L}/icon-small.png`)

// Pantalla de carga: el icono en el centro, fundido con un fondo liso de su mismo color.
const BG = '#150837'
const fade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}"><defs><radialGradient id="f"><stop offset="0.72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${N}" height="${N}" fill="url(#f)"/></svg>`,
)
const soft = await sharp(icon).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer()
await sharp({ create: { width: 2732, height: 2732, channels: 3, background: BG } }).composite([{ input: soft }]).png().toFile(`${L}/splash.png`)
console.log('assets/logo: icon.png, icon-small.png, splash.png')
