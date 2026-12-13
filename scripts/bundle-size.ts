/**
 * Tamaño de lo que descarga la primera visita, tras `npm run build`:
 *   - JS inicial: el script de index.html y sus modulepreload (sin comprimir y en gzip);
 *   - precache del service worker: entradas y bytes de dist/sw.js.
 * Uso: node scripts/bundle-size.ts
 */
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const dist = join(import.meta.dirname, '..', 'dist')
const html = readFileSync(join(dist, 'index.html'), 'utf8')
const js = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1])
let raw = 0
let gz = 0
let biggest = { file: '', size: 0 }
for (const f of js) {
  const buf = readFileSync(join(dist, f))
  raw += buf.length
  gz += gzipSync(buf).length
  if (buf.length > biggest.size) biggest = { file: f, size: buf.length }
}
const kb = (n: number) => `${(n / 1024).toFixed(0)} KB`
console.log(`JS inicial: ${js.length} ficheros, ${kb(raw)} (${kb(gz)} gzip); el mayor, ${biggest.file}: ${kb(biggest.size)}`)

const sw = readFileSync(join(dist, 'sw.js'), 'utf8')
const urls = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1])
const bytes = urls.reduce((s, u) => s + statSync(join(dist, u)).size, 0)
console.log(`Precache: ${urls.length} entradas, ${kb(bytes)}`)
