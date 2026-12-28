import { Chess } from './chessjs.ts'
import type { Color } from './chess.ts'
import { DEPTHS, inOpening, startsOf, type Depth } from './guideProgress.ts'
import { badMoveMarks, renderMoves } from './lessonI18n.ts'

export * from './guideProgress.ts'

/**
 * Guías de apertura (docs/plan-aperturas.md): tipos, comprobaciones puras y qué toca en cada nivel.
 * Los datos van en src/content/guides/<id>.json; las frecuencias, aparte, en src/content/guide-stats/<id>.json
 * (las escribe scripts/guide-stats.ts); el inglés, en src/content/guides-en/<id>.json (texto español → inglés).
 *
 * Las jugadas van en SAN inglesa desde la posición inicial. En los textos, entre llaves: «{Nf3}».
 * Vale para blancas y para negras: «rival» es siempre el otro color.
 */

/** Qué se cuenta de una jugada. */
export interface GuideNote {
  text: string
  /** Lo que busca, en una flecha («c4f7»): la pieza que está en la primera casilla ataca o puede ir a la segunda. */
  arrow?: string
  /** Solo jugadas del alumno: lo que cuesta según el motor (centipeones). Obligatorio si el motor no la aprueba. */
  cost?: number
}

/** Una respuesta del rival y qué hacer. Acaba en jugada del alumno. */
export interface GuideLine {
  id: string
  depth: Depth
  group: string
  name: string
  san: string
  /** Media jugada (desde 0) de la respuesta del rival que da nombre a la línea; 0 = se enseña desde el principio. */
  from: number
  /** Media jugada del rival que es un error (`from` o una posterior): la línea va también a «Castiga el error». */
  mistake?: number
  /** Otras jugadas del alumno que también valen, por posición (jugadas hechas hasta ahí). */
  also?: Record<string, string[]>
}

/** «¿Y ahora qué?»: dónde van tus piezas al acabar la apertura. El rival no mueve mientras se colocan. */
export interface GuidePlan {
  id: string
  depth: Depth
  title: string
  /** Jugadas hasta la posición de partida (acaba en jugada del alumno). */
  after: string
  steps: { move: string; text: string }[]
  /** Qué cambios o finales convienen. */
  end: string
}

/** «Lo que no debes hacer»: el fallo típico, qué pasa y qué se juega. */
export interface GuideAvoid {
  id: string
  depth: Depth
  title: string
  after: string
  bad: string
  /** Lo que pasa después (empieza el rival). */
  reply: string
  text: string
  good: string
  why: string
}

/** Una parada de una partida comentada: qué se cuenta tras `at` medias jugadas. */
export interface GameStop {
  at: number
  text: string
  arrow?: string
  /** La siguiente jugada la busca el alumno (y se explica en la parada de después). */
  ask?: true
  /** La jugada que se acaba de hacer es un error (lo confirma el motor). */
  bad?: true
}

/** Partida real y publicada, contada con palabras propias. La gana quien juega con el color de la guía. */
export interface ModelGame {
  id: string
  white: string
  black: string
  place: string
  year: number
  result: '1-0' | '0-1'
  /** Qué enseña, en una frase. */
  lead: string
  san: string
  stops: GameStop[]
  /** Dónde se puede comprobar. */
  source: string
}

export interface Guide {
  id: string
  name: string
  eco: string
  color: Color
  /** Jugadas que definen la apertura (la posición de su ficha y la que reconoce el buscador). */
  start: string
  /** Otros comienzos que también son esta apertura: el Londres es 3.Af4 tanto tras 1…d5 como tras 1…Cf6 y …g6. */
  starts?: string[]
  /** De qué va, en una frase. */
  lead: string
  /** Lo que cuesta de verdad: sin promesas. */
  honest: string
  /** Grupos de respuestas, en orden de pantalla. */
  groups: { id: string; name: string }[]
  /** La primera es la línea principal. */
  lines: GuideLine[]
  /** Por jugadas hechas, incluida la que se cuenta. Las del alumno son obligatorias. */
  notes: Record<string, GuideNote>
  plans: GuidePlan[]
  avoid: GuideAvoid[]
  /** Partidas modelo comentadas. */
  games?: ModelGame[]
  /** Solo en las guías de defensa: la guía del gambito que se contesta. */
  against?: string
  /** No la eliges, te la encuentras (2.Ac4 o 2.Cc3 cuando juegas 1…e5): se contesta, pero no se recomienda. */
  met?: true
  /** Medias jugadas desde las que se cuenta en la ficha a cuántos rivales te la encuentras (2 si no se dice). */
  reachFrom?: number
  /** Solo en un repertorio del curso puesto con forma de guía (`repAsGuide`): su id. */
  repId?: string
}

/** Qué responden las personas: por jugadas hechas, partidas en las que contestó y [jugada sin jaques, partidas, victorias blancas]. */
export interface GuideStats {
  source: string
  band: [number, number]
  /** Cómo acabaron las partidas que llegaron a la apertura: ganan blancas, tablas, ganan negras. */
  results: [number, number, number]
  pos: Record<string, { n: number; moves: [string, number, number][] }>
}

/** Con menos partidas, la cifra se enseña avisando de que hay pocos datos. */
export const FEW_GAMES = 50
/** Longitud máxima de los textos (se leen en el móvil mientras se juega). */
export const GUIDE_TEXT_MAX = 170

export const sansOf = (san: string) => (san ? san.split(' ') : [])
export const prefix = (san: string, plies: number) => sansOf(san).slice(0, plies).join(' ')
const normSan = (s: string) => s.replace(/[+#]/g, '')

/** ¿Mueve el alumno en esta media jugada? */
export const guideTurn = (color: Color, ply: number) => (ply % 2 === 0) === (color === 'white')

/** Posición tras unas jugadas SAN. */
export function fenAfterSans(san: string): string {
  const c = new Chess()
  for (const s of sansOf(san)) c.move(s)
  return c.fen()
}

/** La misma posición con el turno del otro bando (sin captura al paso). */
export function passTurn(fen: string): string {
  const p = fen.split(' ')
  p[1] = p[1] === 'w' ? 'b' : 'w'
  p[3] = '-'
  return p.join(' ')
}

/** Cuántos rivales de cada 100 responden eso, y con cuántas partidas se sabe. */
export function replyShare(stats: GuideStats, line: Pick<GuideLine, 'san' | 'from'>): { pct: number; n: number; of: number } | null {
  const at = stats.pos[prefix(line.san, line.from)]
  const reply = sansOf(line.san)[line.from]
  if (!at || !reply || line.from === 0) return null
  const of = at.n
  const n = at.moves.find((m) => m[0] === normSan(reply))?.[1] ?? 0
  return of ? { pct: Math.round((100 * n) / of), n, of } : null
}

// ── Partes y progreso ──────────────────────────────────────────────────────────────────────────────────────────

export type GuidePart =
  | { key: string; kind: 'line'; depth: Depth; line: GuideLine }
  | { key: string; kind: 'plan'; depth: Depth; plan: GuidePlan }
  | { key: string; kind: 'avoid'; depth: Depth; avoid: GuideAvoid }

/** Clave de una partida comentada en la dirección y en lo hecho. No cuenta como parte: se ven cuando apetece. */
export const gameKey = (game: Pick<ModelGame, 'id'>) => `j:${game.id}`
/** «Rival (blancas) – rival (negras), año». */
export const gameTitle = (g: Pick<ModelGame, 'white' | 'black'>) => `${g.white} – ${g.black}`

/** Partes de la guía hasta un nivel, en el orden en que se estudian. Las claves no cambian al subir de nivel. */
export function guideParts(g: Guide, depth: Depth): GuidePart[] {
  return DEPTHS.filter((d) => d <= depth).flatMap((d) => [
    ...g.lines.filter((l) => l.depth === d).map((line): GuidePart => ({ key: `l:${line.id}`, kind: 'line', depth: d, line })),
    ...g.plans.filter((p) => p.depth === d).map((plan): GuidePart => ({ key: `p:${plan.id}`, kind: 'plan', depth: d, plan })),
    ...g.avoid.filter((a) => a.depth === d).map((avoid): GuidePart => ({ key: `a:${avoid.id}`, kind: 'avoid', depth: d, avoid })),
  ])
}

/** Líneas en las que el rival se equivoca, hasta un nivel. */
export const mistakeLines = (g: Guide, depth: Depth) => g.lines.filter((l) => l.mistake !== undefined && l.depth <= depth)

/** Lo siguiente sin hacer del nivel elegido. */
export const nextPart = (parts: GuidePart[], done: Record<string, number>) => parts.find((p) => !done[p.key])

// ── Idioma ─────────────────────────────────────────────────────────────────────────────────────────────────────

const TEXT_KEYS = new Set(['name', 'lead', 'honest', 'text', 'title', 'end', 'why', 'place'])

function mapTexts(v: unknown, f: (s: string) => string, key = ''): unknown {
  if (typeof v === 'string') return TEXT_KEYS.has(key) ? f(v) : v
  if (Array.isArray(v)) return v.map((x) => mapTexts(x, f))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mapTexts(x, f, k)]))
  return v
}

/** Todos los textos de la guía, sin repetir. */
export function guideTexts(g: Guide): string[] {
  const out = new Set<string>()
  mapTexts(g, (s) => (out.add(s), s))
  return [...out]
}

/** La guía lista para enseñar: traducida (si hay diccionario) y con las jugadas en las letras del idioma. */
export const localizeGuide = (g: Guide, dict: Record<string, string> = {}, lang?: string): Guide =>
  mapTexts(g, (s) => renderMoves(dict[s] ?? s, lang)) as Guide

// ── Comprobaciones ─────────────────────────────────────────────────────────────────────────────────────────────

/** Jugada del alumno que hay que mirar con el motor. */
export interface GuideMove {
  where: string
  fen: string
  san: string
  uci: string
  cost?: number
  /** Es el castigo de un error: tiene que ganar algo de verdad. */
  punish?: boolean
  /** Se pregunta en una partida comentada: tiene que ser la única buena. */
  ask?: boolean
  /** Otras aceptadas aquí. */
  also: string[]
}

/** Error del rival o del alumno: el motor tiene que estar de acuerdo en que lo es. */
export interface GuideFault {
  where: string
  fen: string
  san: string
  /** Mejor jugada según la guía (solo en los del alumno). */
  good?: string
}

/** ¿Apunta de verdad la pieza de `from` a `to` (ataca la casilla o puede ir)? */
export function arrowOk(fen: string, arrow: string): boolean {
  if (!/^([a-h][1-8]){2}$/.test(arrow)) return false
  const [from, to] = [arrow.slice(0, 2), arrow.slice(2)] as Parameters<Chess['get']>[0][]
  const piece = new Chess(fen).get(from)
  if (!piece) return false
  if (new Chess(fen).attackers(to, piece.color).includes(from)) return true
  const f = fen.split(' ')[1] === piece.color ? fen : passTurn(fen)
  try {
    return new Chess(f).moves({ square: from, verbose: true }).some((m) => m.to === to)
  } catch {
    return false
  }
}

/**
 * Estructura, legalidad y coherencia de una guía. Devuelve los errores y lo que tiene que comprobar el motor
 * (jugadas del alumno por posición y errores del rival y del alumno).
 */
export function checkGuide(g: Guide): { errors: string[]; moves: GuideMove[]; faults: GuideFault[] } {
  const errors: string[] = []
  const moves = new Map<string, GuideMove>()
  const faults: GuideFault[] = []
  if (!/^[a-z0-9-]+$/.test(g.id)) errors.push(`id inválido: ${g.id}`)
  if (!/^[A-E]\d\d$/.test(g.eco)) errors.push(`ECO inválido: ${g.eco}`)
  if (g.color !== 'white' && g.color !== 'black') errors.push(`color inválido: ${g.color}`)
  for (const s of guideTexts(g)) {
    if (!s.trim()) errors.push('hay un texto vacío')
    if (s.length > GUIDE_TEXT_MAX) errors.push(`texto de ${s.length} caracteres (máximo ${GUIDE_TEXT_MAX}): «${s.slice(0, 50)}…»`)
    for (const m of badMoveMarks(s)) errors.push(`${m} no es una jugada: «${s.slice(0, 50)}…»`)
  }
  for (const [what, ids] of Object.entries({
    líneas: g.lines.map((l) => l.id),
    planes: g.plans.map((p) => p.id),
    avisos: g.avoid.map((a) => a.id),
    grupos: g.groups.map((x) => x.id),
    nombres: g.lines.map((l) => l.name),
  }))
    if (new Set(ids).size !== ids.length) errors.push(`${what}: hay repetidos`)
  for (const x of [...g.lines, ...g.plans, ...g.avoid]) if (!DEPTHS.includes(x.depth)) errors.push(`${x.id}: depth inválido`)
  for (const d of DEPTHS) if (!g.lines.some((l) => l.depth === d)) errors.push(`sin líneas para el nivel ${d}`)
  if (g.lines[0]?.depth !== 1 || g.lines[0].from !== 0) errors.push('la primera línea debe ser la principal: depth 1 y from 0')

  /** Juega `san` jugada a jugada; `each` recibe la posición anterior y la siguiente. */
  const replay = (where: string, san: string, each: (i: number, before: string, m: { san: string; uci: string }, after: string) => void): string[] | null => {
    const c = new Chess()
    const sans = sansOf(san)
    for (const [i, s] of sans.entries()) {
      const before = c.fen()
      try {
        const m = c.move(s)
        if (m.san !== s) errors.push(`${where}: escribe ${m.san} en vez de ${s}`)
        each(i, before, { san: m.san, uci: m.from + m.to + (m.promotion ?? '') }, c.fen())
      } catch {
        errors.push(`${where}: jugada ilegal "${s}" tras ${sans.slice(0, i).join(' ') || 'el inicio'}`)
        return null
      }
    }
    return sans
  }

  const usedNotes = new Set<string>()
  const positions = new Set<string>()
  for (const l of g.lines) {
    const where = `${g.id}/${l.id}`
    if (!g.groups.some((x) => x.id === l.group)) errors.push(`${where}: grupo desconocido ${l.group}`)
    const alsoUsed = new Set<string>()
    const sans = replay(where, l.san, (i, before, m, after) => {
      const pre = prefix(l.san, i)
      const key = prefix(l.san, i + 1)
      positions.add(key)
      const note = g.notes[key]
      if (note) {
        usedNotes.add(key)
        if (note.arrow && !arrowOk(after, note.arrow)) errors.push(`${where}: la flecha ${note.arrow} no vale tras ${key}`)
        if (note.cost !== undefined && !guideTurn(g.color, i)) errors.push(`${where}: cost en una jugada del rival (${key})`)
      }
      if (!guideTurn(g.color, i)) {
        if (i === l.from && !note) errors.push(`${where}: falta contar qué busca el rival con ${m.san} (nota "${key}")`)
        if (i === l.mistake) faults.push({ where, fen: before, san: m.san })
        return
      }
      if (i >= l.from && !note) errors.push(`${where}: falta el porqué de ${m.san} (nota "${key}")`)
      const also = l.also?.[pre] ?? []
      if (also.length) alsoUsed.add(pre)
      for (const a of also) {
        try {
          if (new Chess(before).move(a).san !== a || a === m.san) errors.push(`${where}: also ${a} mal escrita`)
        } catch {
          errors.push(`${where}: also ilegal ${a} tras ${pre}`)
        }
      }
      const fk = before.split(' ').slice(0, 4).join(' ')
      const prev = moves.get(fk)
      if (prev && prev.san !== m.san) errors.push(`${where}: tras ${pre} juega ${m.san}, pero ${prev.where} juega ${prev.san}`)
      else if (!prev) moves.set(fk, { where, fen: before, san: m.san, uci: m.uci, cost: note?.cost, also })
      else prev.also = [...new Set([...prev.also, ...also])]
      if (l.mistake && i === l.mistake + 1) moves.get(fk)!.punish = true
    })
    if (!sans) continue
    for (const k of Object.keys(l.also ?? {})) if (!alsoUsed.has(k)) errors.push(`${where}: also en "${k}", donde no juega el alumno`)
    if (!guideTurn(g.color, sans.length - 1)) errors.push(`${where}: debe acabar en jugada del alumno`)
    if (l.from !== 0 && (l.from >= sans.length - 1 || guideTurn(g.color, l.from))) errors.push(`${where}: from debe ser una jugada del rival`)
    if (l.mistake !== undefined && (l.mistake < l.from || l.mistake >= sans.length - 1 || guideTurn(g.color, l.mistake))) errors.push(`${where}: mistake debe ser una jugada del rival desde from`)
  }
  for (const a of g.lines)
    for (const b of g.lines) if (a !== b && (b.san + ' ').startsWith(a.san + ' ')) errors.push(`${g.id}/${a.id} es el principio de ${b.id} (sobra)`)
  for (const k of Object.keys(g.notes)) if (!usedNotes.has(k)) errors.push(`${g.id}: nota "${k}" sin usar`)
  for (const s of startsOf(g)) if (!g.lines.some((l) => (l.san + ' ').startsWith(s + ' '))) errors.push(`${g.id}: ${s === g.start ? 'start' : `starts «${s}»`} no es el principio de ninguna línea`)

  for (const p of g.plans) {
    const where = `${g.id}/${p.id}`
    if (!positions.has(p.after)) errors.push(`${where}: after no sale en ninguna línea`)
    const sans = replay(where, p.after, () => {})
    if (!sans) continue
    if (!guideTurn(g.color, sans.length - 1)) errors.push(`${where}: after debe acabar en jugada del alumno`)
    let fen = fenAfterSans(p.after)
    for (const s of p.steps) {
      try {
        const c = new Chess(passTurn(fen))
        if (c.move(s.move).san !== s.move) errors.push(`${where}: ${s.move} mal escrita`)
        if (c.isCheck()) errors.push(`${where}: ${s.move} da jaque y el rival tendría que mover`)
        fen = c.fen()
      } catch {
        errors.push(`${where}: no se puede jugar ${s.move}`)
        break
      }
    }
  }
  for (const a of g.avoid) {
    const where = `${g.id}/${a.id}`
    const sans = replay(where, [a.after, a.bad, a.reply].filter(Boolean).join(' '), () => {})
    const fine = replay(where, `${a.after} ${a.good}`, () => {})
    if (!sans || !fine) continue
    if (!guideTurn(g.color, fine.length - 1)) errors.push(`${where}: en after no le toca al alumno`)
    const fen = fenAfterSans(a.after)
    faults.push({ where, fen, san: a.bad, good: a.good })
    const taught = moves.get(fen.split(' ').slice(0, 4).join(' '))
    if (!taught) errors.push(`${where}: after no sale en ninguna línea`)
    else if (taught.san !== a.good) errors.push(`${where}: la buena es ${a.good}, pero ${taught.where} enseña ${taught.san}`)
  }
  const asked: GuideMove[] = []
  if (new Set(g.games?.map((x) => x.id)).size !== (g.games?.length ?? 0)) errors.push('partidas: hay repetidas')
  for (const game of g.games ?? []) {
    const where = `${g.id}/${gameKey(game)}`
    if ((game.result === '1-0') !== (g.color === 'white')) errors.push(`${where}: no gana el color de la guía`)
    if (!game.source.startsWith('https://')) errors.push(`${where}: falta dónde comprobarla`)
    const stops = new Map(game.stops.map((s) => [s.at, s]))
    const ats = game.stops.map((s) => s.at)
    if (!ats.length || ats.some((at, i) => at <= (ats[i - 1] ?? 0))) errors.push(`${where}: las paradas van en orden y sin repetir`)
    const sans = replay(where, game.san, (i, before, m, after) => {
      const [here, prev] = [stops.get(i + 1), stops.get(i)]
      if (here?.arrow && !arrowOk(after, here.arrow)) errors.push(`${where}: la flecha ${here.arrow} no vale tras ${prefix(game.san, i + 1)}`)
      if (here?.bad) faults.push({ where, fen: before, san: m.san })
      if (!prev?.ask) return
      if (!guideTurn(g.color, i)) errors.push(`${where}: en la parada ${i} no le toca al alumno`)
      if (!here) errors.push(`${where}: falta explicar ${m.san}, que la busca el alumno`)
      asked.push({ where, fen: before, san: m.san, uci: m.uci, ask: true, also: [] })
    })
    if (!sans) continue
    if (ats.at(-1) !== sans.length) errors.push(`${where}: la última parada tiene que ser el final (${sans.length})`)
    if (stops.get(sans.length)?.ask) errors.push(`${where}: no queda jugada que buscar`)
  }
  return { errors, moves: [...moves.values(), ...asked], faults }
}

/** Lo que puede perder una jugada del alumno sin avisar de su precio (centipeones; igual que las lecciones). */
export const GUIDE_TOLERANCE = 60
/** Lo mínimo que tiene que valer un castigo, desde el lado del alumno. */
export const PUNISH_MIN = 60
/** Lo que tiene que sacar a la segunda una jugada que se pregunta. */
export const ASK_GAP = 40

/**
 * Qué dice el motor de una jugada enseñada: `top`, las mejores de la posición; `played`, lo que vale la enseñada;
 * `also`, las otras que se aceptan. Todo desde el lado del alumno.
 */
export function assessGuideMove(
  m: Pick<GuideMove, 'san' | 'uci' | 'cost' | 'punish' | 'ask'>,
  top: { uci: string; score: number }[],
  played: number,
  also: { san: string; played: number }[] = [],
): { errors: string[]; warnings: string[] } {
  const errors: string[] = []
  const warnings: string[] = []
  // Mirada aparte puede salir algo distinta: si es la primera del motor, no pierde nada.
  if (top[0]?.uci === m.uci) played = top[0].score
  const best = Math.max(top[0]?.score ?? played, played)
  const loss = best - played
  // Con ventaja decisiva da igual ganar de otra manera.
  const winning = played >= 300
  if (m.cost === undefined) {
    if (loss > GUIDE_TOLERANCE && !winning) errors.push(`${m.san} pierde ${loss} frente a ${top[0]?.uci}: cámbiala o di lo que cuesta (cost)`)
  } else if (Math.abs(loss - m.cost) > 35) errors.push(`${m.san} cuesta ${loss}, no ${m.cost}`)
  const other = top.find((x) => x.uci !== m.uci)
  if (m.ask && other && best - other.score < ASK_GAP) errors.push(`${other.uci} vale casi lo mismo que ${m.san}: no se puede preguntar`)
  if (m.punish && played < PUNISH_MIN) errors.push(`${m.san} no castiga nada (vale ${played})`)
  for (const a of also) if (best - a.played > GUIDE_TOLERANCE && a.played < 200) errors.push(`also ${a.san} pierde ${best - a.played}`)
  if (m.punish && top[0] && top[0].uci !== m.uci && loss > 30 && !also.some((a) => a.played >= top[0].score - 30)) warnings.push(`${top[0].uci} (${top[0].score}) castiga más que ${m.san} (${played})`)
  return { errors, warnings }
}

/**
 * Respuestas del rival que hay que contestar y ninguna línea contesta: las que salen en una de cada doscientas partidas de la
 * apertura (o, antes de llegar a ella, de la posición de la que se desvían) y en al menos `minPct` de cada cien aquí.
 * Si solo cambian el orden y llevan a una posición que ya se enseña, están contestadas.
 */
export function uncovered(g: Guide, stats: GuideStats, minShare = 0.005, minPct = 4): string[] {
  const at = (san: string) => fenAfterSans(san).split(' ').slice(0, 4).join(' ')
  const after = new Map<string, Set<string>>()
  const known = new Set<string>()
  for (const l of g.lines)
    sansOf(l.san).forEach((s, i) => {
      if (guideTurn(g.color, i)) return
      if (i + 1 < sansOf(l.san).length) known.add(at(prefix(l.san, i + 1)))
      const k = at(prefix(l.san, i))
      after.set(k, (after.get(k) ?? new Set()).add(normSan(s)))
    })
  // De lo que te encuentras solo se contesta eso: lo de antes es otra apertura.
  const inside = (k: string) => inOpening(g, k)
  const all = Math.max(...Object.values(stats.pos).map((p) => p.n))
  const start = startsOf(g).reduce((sum, s) => sum + (stats.pos[s]?.n ?? 0), 0) || all
  const out: string[] = []
  for (const [k, p] of Object.entries(stats.pos)) {
    const have = after.get(at(k))
    const min = minShare * (inside(k) ? start : all)
    if (!have || ((g.against || g.met) && !inside(k))) continue
    for (const [san, n] of p.moves)
      if (n >= min && (100 * n) / p.n >= minPct && !have.has(san) && !known.has(at(`${k} ${san}`))) out.push(`${k}: ${san} ${Math.round((100 * n) / p.n)} % (${n} partidas)`)
  }
  return out
}
