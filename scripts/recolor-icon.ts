// Cambia el degradado naranja del fondo de las imágenes maestras del icono por otro, sin tocar el dibujo.
// Cada píxel parecido al fondo de su fila se desplaza hacia el color nuevo (con transición suave en los bordes,
// así se conservan brillos y sombras). Uso: node scripts/recolor-icon.ts <entrada> <salida> <#arriba> <#abajo>
import sharp from 'sharp'

const [src, out, top, bottom] = process.argv.slice(2)
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const T = hex(top)
const B = hex(bottom)
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H } = info
const px = (x: number, y: number) => {
  const i = (y * W + x) * 3
  return [data[i], data[i + 1], data[i + 2]]
}
for (let y = 0; y < H; y++) {
  // Fondo de la fila: media de los bordes izquierdo y derecho.
  const l = px(4, y)
  const r = px(W - 5, y)
  const bg = l.map((v, k) => (v + r[k]) / 2)
  const t = y / (H - 1)
  const nb = T.map((v, k) => v + (B[k] - v) * t)
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3
    const d = Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2])
    const a = d < 22 ? 1 : d > 48 ? 0 : 1 - (d - 22) / 26
    if (!a) continue
    for (let k = 0; k < 3; k++) data[i + k] = Math.max(0, Math.min(255, Math.round(data[i + k] + (nb[k] - bg[k]) * a)))
  }
}
await sharp(data, { raw: { width: W, height: H, channels: 3 } }).png().toFile(out)
console.log(out)
