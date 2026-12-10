// Copia Stockfish 19 lite single-thread (WASM) a public/engine/ para servirlo como Web Worker.
// Se ejecuta solo antes de `dev` y `build` (public/engine/ está en .gitignore).
import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const out = join(root, 'public', 'engine')
mkdirSync(out, { recursive: true })
for (const f of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm'])
  copyFileSync(join(root, 'node_modules', 'stockfish', 'bin', f), join(out, f))
