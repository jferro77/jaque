import { createReadStream, createWriteStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { PassThrough } from 'node:stream'
import { parseMovetext } from '../../scripts/lib/explorer.ts'
const input = new PassThrough()
const dec = createZstdDecompress()
dec.on('error', () => input.end())
createReadStream('.cache/lichess-2026-11-sample.pgn.zst').pipe(dec).pipe(input)
const out = Array.from({ length: 6 }, (_, i) => createWriteStream(`.cache/cat/g${i}.txt`))
const buf: string[][] = out.map(() => [])
const bucket = (a: string, b = '') => (a === 'e4' ? (b === 'e5' ? 0 : b === 'c5' ? 1 : 2) : a === 'd4' ? (b === 'd5' ? 3 : 4) : 5)
let h: Record<string, string> = {}, games = 0
for await (const line of createInterface({ input, crlfDelay: Infinity })) {
  if (line.startsWith('[')) { const m = /^\[(\w+) "(.*)"\]$/.exec(line); if (m) h[m[1]] = m[2]; continue }
  if (!line.trim()) continue
  const { Event = '', WhiteElo, BlackElo, Result } = h
  h = {}
  const avg = (Number(WhiteElo) + Number(BlackElo)) / 2
  const r = Result === '1-0' ? 'w' : Result === '0-1' ? 'b' : Result === '1/2-1/2' ? 'd' : ''
  if (!r || !(avg >= 1000 && avg < 1900) || !/\b(Blitz|Rapid|Classical)\b/.test(Event)) continue
  games++
  const s = parseMovetext(line.slice(0, 960), 24, line.length > 960)
  const k = bucket(s[0], s[1])
  buf[k].push(`${s.join(' ')} ${r}`)
  if (buf[k].length > 5000) { out[k].write(buf[k].join('\n') + '\n'); buf[k] = [] }
}
out.forEach((o, i) => o.end(buf[i].join('\n') + '\n'))
console.log(games)
