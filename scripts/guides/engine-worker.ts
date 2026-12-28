// Proceso ayudante: un motor que evalúa las posiciones que le mandan (tree.ts, probe.ts y games.ts).
import { cachedEngine } from '../lib/engine.ts'

const engine = cachedEngine('.cache/guides/none.json', 3, 'lite-single', { readOnly: true })
process.on('message', async (m: { fen: string; depth: number }) => process.send!(await engine.analyse(m.fen, m.depth)))
