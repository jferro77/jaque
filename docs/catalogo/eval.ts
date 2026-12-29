// 2 motores, profundidad 20: evaluación desde blancas del primer inicio de cada guía
import { readFileSync, writeFileSync } from 'node:fs'
import { fork } from 'node:child_process'
import { createRequire } from 'node:module'
import { Chess } from 'chess.js'
import { load } from './build-t.mjs'
type J = { id: string; fen: string }
if (process.send) {
  const require = createRequire(import.meta.url)
  let on = (_: string) => {}
  const e = require('stockfish')('lite-single', (l: string) => on(l))
  e.processCommand('uci'); e.processCommand('setoption name Hash value 128')
  process.on('message', (j: J) => {
    let cp = 0, mv = '', d = 0
    on = (l) => {
      const m = /depth (\d+) .*score (cp|mate) (-?\d+) .*? pv (\S+)/.exec(l)
      if (m && !/bound/.test(l)) { d = +m[1]; cp = m[2] === 'cp' ? +m[3] : Math.sign(+m[3]) * 9999; mv = m[4] }
      if (l.startsWith('bestmove')) { on = () => {}; const c = new Chess(j.fen); const san = mv ? c.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] }).san : ''; process.send!({ id: j.id, cp: j.fen.includes(' w ') ? cp : -cp, d, san }) }
    }
    e.processCommand('ucinewgame'); e.processCommand(`position fen ${j.fen}`); e.processCommand('go depth 20 movetime 4000')
  })
} else {
  const out: Record<string, unknown> = (() => { try { return JSON.parse(readFileSync('.cache/cat/eval.json', 'utf8')) } catch { return {} } })()
  const jobs = load().flatMap((g: any) => g.starts.slice(0, 1).map((s: string) => { const c = new Chess(); for (const m of s.split(' ')) c.move(m.replace('Bxf7', 'Bxf7+')); return { id: s, fen: c.fen() } }))
    .filter((j: J, i: number, a: J[]) => !(j.id in out) && a.findIndex((x) => x.id === j.id) === i)
  console.log(jobs.length)
  await Promise.all([0, 1].map(() => new Promise<void>((ok) => {
    const w = fork('.cache/cat/eval.ts')
    const next = () => { const j = jobs.shift(); if (j) w.send(j); else { w.kill(); ok() } }
    w.on('message', (r: any) => { out[r.id] = r; writeFileSync('.cache/cat/eval.json', JSON.stringify(out)); next() })
    next()
  })))
  console.log('hecho', Object.keys(out).length)
}
