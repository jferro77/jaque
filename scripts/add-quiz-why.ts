/**
 * Añade a los quiz de las lecciones el campo `why` (por qué falla cada opción) desde un JSON
 * `{ "N1-TAC-01#1": ["", "…", "…"] }` (id de lección # índice del paso). Uso:
 *   node scripts/add-quiz-why.ts <fichero.json>
 * Comprueba que cada entrada encaja con el quiz (mismo número de opciones, la correcta vacía, ≤ 120 caracteres).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { WHY_MAX } from '../src/lib/lesson.ts'

const DIR = 'src/content/lessons'
const input = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Record<string, string[]>
const byLesson = new Map<string, [number, string[]][]>()
for (const [key, why] of Object.entries(input)) {
  const [id, step] = key.split('#')
  byLesson.set(id, [...(byLesson.get(id) ?? []), [Number(step), why]])
}

let n = 0
const errs: string[] = []
for (const [id, entries] of byLesson) {
  const file = join(DIR, `${id}.json`)
  const raw = readFileSync(file, 'utf8')
  const lesson = JSON.parse(raw)
  for (const [k, why] of entries) {
    const s = lesson.steps[k]
    if (s?.type !== 'quiz') errs.push(`${id}#${k}: no es un quiz`)
    else if (why.length !== s.options.length) errs.push(`${id}#${k}: ${why.length} textos para ${s.options.length} opciones`)
    else if (why[s.answer] !== '') errs.push(`${id}#${k}: la respuesta correcta debe ir vacía`)
    else if (why.some((w, j) => j !== s.answer && (!w.trim() || w.length > WHY_MAX))) errs.push(`${id}#${k}: texto vacío o de más de ${WHY_MAX}`)
    else {
      s.why = why
      n++
    }
  }
  // Se inserta la línea `"why": […]` tras `explanation` sin reformatear el resto del fichero.
  let text = raw
  for (const [k] of entries) {
    const s = lesson.steps[k]
    if (!s?.why) continue
    const exp = `"explanation": ${JSON.stringify(s.explanation)}`
    const at = text.indexOf(exp)
    if (at < 0 || text.indexOf(exp, at + 1) >= 0) {
      errs.push(`${id}#${k}: no se encontró una única explanation`)
      continue
    }
    const lineStart = text.lastIndexOf('\n', at) + 1
    const indent = text.slice(lineStart, at)
    const end = at + exp.length
    const rest = text.slice(end).replace(/^,?\s*"why":\s*\[[^\]]*\]/, '')
    text = text.slice(0, end) + `,\n${indent}"why": ${JSON.stringify(s.why).replace(/","/g, '", "')}` + rest
  }
  JSON.parse(text)
  writeFileSync(file, text)
}
for (const e of errs) console.error(e)
console.log(`${n} quiz con why`)
if (errs.length) process.exit(1)
