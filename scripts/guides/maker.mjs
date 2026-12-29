// Constructor de guías de apertura: se escribe una vez, en los dos idiomas, y salen src/content/guides/<id>.json y guides-en/<id>.json.
// Plantilla: alapin.mjs. Los pasos y la lista de comprobación están en docs/plan-aperturas.md («Cómo se hace una guía»).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

/** `abbr`: abreviaturas de posiciones ([letra, jugadas]) en orden de expansión: una puede apoyarse en las siguientes. */
export function maker(abbr) {
  const en = {}
  const bad = []
  const T = (es, e) => {
    if (!e) throw new Error('sin inglés: ' + es)
    if (en[es] && en[es] !== e) bad.push('dos traducciones: ' + es + ' → ' + en[es] + ' / ' + e)
    en[es] = e
    return es
  }
  const X = (s) => abbr.reduce((a, [k, v]) => a.replace(new RegExp(`^${k}\\b`), v), s)
  const plies = (s) => X(s).split(' ').length
  const [lines, notes, plans, avoid, games, traps] = [[], {}, [], [], [], []]
  const api = {
    /** Nota de una posición. `x`: flecha («c4f7») o { arrow, cost }. */
    n(k, es, e, x = {}) {
      k = X(k)
      if (notes[k]) bad.push('nota doble: ' + k)
      notes[k] = { text: T(es, e), ...(typeof x === 'string' ? { arrow: x } : x) }
    },
    /** Línea. `from` y `mistake`: jugadas hasta la respuesta que le da nombre y hasta el error, incluidas. */
    L(id, depth, group, es, e, san, from, mistake, also) {
      lines.push({
        id, depth, group, name: T(es, e), san: X(san), from: from ? plies(from) - 1 : 0,
        ...(mistake && { mistake: plies(mistake) - 1 }),
        ...(also && { also: Object.fromEntries(Object.entries(also).map(([k, v]) => [X(k), v])) }),
      })
    },
    /**
     * Línea y sus notas a la vez: `moves` = jugadas desde `base`, cada una «Nf3» (sin nota, o ya contada en otra línea) o
     * [jugada, es, en, flecha o { arrow, cost }]. `from` y `mistake`: cuál de ellas (desde 0) le da nombre y cuál es el error.
     */
    S(id, depth, group, es, e, base, moves, { from = 0, mistake, also } = {}) {
      const sans = moves.map((m) => (typeof m === 'string' ? m : m[0]))
      const at = (i) => [base, ...sans.slice(0, i + 1)].filter(Boolean).join(' ')
      moves.forEach((m, i) => typeof m !== 'string' && api.n(at(i), ...m.slice(1)))
      api.L(id, depth, group, es, e, at(sans.length - 1), base && at(from), mistake !== undefined && at(mistake), also)
    },
    /** Plan: `steps` = [jugada, es, en]. */
    P(id, depth, es, e, after, steps, endEs, endEn) {
      plans.push({ id, depth, title: T(es, e), after: X(after), steps: steps.map(([move, a, b]) => ({ move, text: T(a, b) })), end: T(endEs, endEn) })
    },
    /** Lo que no debes hacer. */
    V(id, depth, es, e, after, bad, reply, t1, t2, good, w1, w2) {
      avoid.push({ id, depth, title: T(es, e), after: X(after), bad, reply, text: T(t1, t2), good, why: T(w1, w2) })
    },
    /** Partida comentada: `stops` = [medias jugadas, es, en, flecha o { arrow, ask, bad }]. */
    J(id, source, san, white, black, place, year, result, lead, stops) {
      games.push({ id, white, black, place: T(...place), year, result, lead: T(...lead), san, stops: stops.map(([at, a, b, x = {}]) => ({ at, text: T(a, b), ...(typeof x === 'string' ? { arrow: x } : x) })), source })
    },
    /**
     * Trampa (docs/tandas/trampas.md). `t` = { after, bait, best, cost, text: [es, en], arrow, fall, win: [es, en], dodge, safe: [es, en] };
     * con `theirs: true` el cebo es del rival y no lleva `best` ni `cost`.
     */
    trap(id, es, e, { after, text, win, safe, ...t }) {
      traps.push({ id, title: T(es, e), ...t, after: X(after), text: T(...text), win: T(...win), safe: T(...safe) })
    },
    save(head, groups) {
      const g = {
        ...head, start: X(head.start), ...(head.starts && { starts: head.starts.map(X) }), name: T(...head.name), lead: T(...head.lead), honest: T(...head.honest),
        groups: groups.map(([id, a, b]) => ({ id, name: T(a, b) })), lines, notes, plans, avoid, ...(games.length && { games }),
      }
      // Las trampas que se escribieron aparte (scripts/guides/trampas.mjs) se conservan.
      const file = (dir) => `src/content/${dir}/${g.id}.json`
      const old = !traps.length && existsSync(file('guides')) ? (JSON.parse(readFileSync(file('guides'), 'utf8')).traps ?? []) : []
      if (old.length) {
        const dict = JSON.parse(readFileSync(file('guides-en'), 'utf8'))
        for (const t of old) for (const s of [t.title, t.text, t.win, t.safe]) T(s, dict[s])
      }
      if (traps.length || old.length) g.traps = traps.length ? traps : old
      if (bad.length) throw new Error(bad.join('\n'))
      for (const [dir, data] of [['guides', g], ['guides-en', en]]) writeFileSync(`src/content/${dir}/${g.id}.json`, JSON.stringify(data, null, 2) + '\n')
      console.log(`${g.id}: ${lines.length} líneas (${[1, 2, 3].map((d) => lines.filter((l) => l.depth === d).length)}), ${lines.filter((l) => l.mistake).length} castigos, ${Object.keys(notes).length} notas`)
    },
  }
  return api
}
