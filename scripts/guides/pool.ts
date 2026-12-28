import { fork } from 'node:child_process'

export interface Line { cp?: number; mate?: number; pv: string[] }

/** Reparte posiciones entre varios motores. Las cifras son de quien mueve. */
export function pool(procs: number) {
  const workers = Array.from({ length: procs }, () => fork('scripts/guides/engine-worker.ts'))
  const idle = [...workers]
  const queue: { fen: string; depth: number; ok: (l: Line[]) => void }[] = []
  const pump = () => {
    while (idle.length && queue.length) {
      const w = idle.pop()!
      const job = queue.shift()!
      w.once('message', (r) => {
        job.ok((r as { lines: Line[] }).lines)
        idle.push(w)
        pump()
      })
      w.send({ fen: job.fen, depth: job.depth })
    }
  }
  return {
    analyse: (fen: string, depth = 16) =>
      new Promise<Line[]>((ok) => {
        queue.push({ fen, depth, ok })
        pump()
      }),
    close: () => workers.forEach((w) => w.kill()),
  }
}

export const score = (l: Line) => (l.mate !== undefined ? (l.mate > 0 ? 9999 : -9999) : (l.cp ?? 0))

/** Abre una abreviatura del principio (`[['N', 'C Nc6 d4'], ['C', 'e4 c5 c3']]`, en orden). */
export const expand = (abbr: [string, string][], s: string) => abbr.reduce((a, [k, v]) => a.replace(new RegExp(`^${k}\\b`), v), s)
