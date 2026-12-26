import { isRegular } from './gameKind.ts'
import type { ImportedGame, MistakePuzzle } from './types.ts'
import { MIN_OWN_MOVES, ownPlayed } from './highlights.ts'
import { ERROR_CLASSES, gameAccuracy, moveAccuracies, type GameReview, type MoveReview, type Phase } from './review.ts'
import { openingName } from './openingNames.ts'
import { t } from '../i18n/index.ts'

/**
 * Perfil de debilidades e informe a partir de las partidas revisadas del usuario
 * (ideas de Aimchess, Lichess Insights y similares; cálculo propio). Todo puro.
 */

export interface ReviewedGame {
  game: ImportedGame
  review: GameReview
}

export type Pillar = 'TAC' | 'CAL' | 'FIN' | 'EST' | 'MED' | 'ANA'
export const PILLAR_NAMES: Record<Pillar, string> = {
  TAC: t('Táctica'),
  CAL: t('Cálculo'),
  FIN: t('Finales'),
  EST: t('Estrategia'),
  MED: t('Medio juego'),
  ANA: t('Análisis de partidas'),
}

export type SkillId = 'opening' | 'tactics' | 'endgame' | 'conversion' | 'defense' | 'time'
export const SKILL_NAMES: Record<SkillId, string> = {
  opening: t('Apertura'),
  tactics: t('Táctica'),
  endgame: t('Finales'),
  conversion: t('Aprovechar ventaja'),
  defense: t('Recursos defensivos'),
  time: t('Gestión del tiempo'),
}

export interface Weakness {
  id: string
  label: string
  detail: string
  /** 0..1: cuánto conviene trabajarlo. */
  severity: number
  /** Temas de puzzles de Lichess para practicar. */
  themes: string[]
  pillar: Pillar
}

export interface Bucket {
  key: string
  label: string
  games: number
  /** Puntos / partidas (0..1). */
  score: number
  accuracy: number
  errorsPerGame: number
}

export interface PhaseStat {
  phase: Phase
  moves: number
  accuracy: number
  /** Errores, errores graves y oportunidades perdidas por cada 10 jugadas propias. */
  errorRate: number
}

export interface ThemeStat {
  theme: string
  label: string
  allowed: number
  missed: number
}

export interface Records {
  bestAccuracy?: { gameId: string; accuracy: number }
  mostBrilliants?: { gameId: string; count: number }
  bestWinVs?: { gameId: string; rating: number }
  longestWin?: { gameId: string; moves: number }
  cleanest?: { gameId: string; errors: number }
}

export interface Brilliant {
  gameId: string
  ply: number
  san: string
  fenBefore: string
  uci: string
  color: 'w' | 'b'
  playedAt: number
  opponent: string
}

export interface TrendPoint {
  gameId: string
  playedAt: number
  accuracy: number
  rating?: number
}

export interface Report {
  games: number
  moves: number
  accuracy: number
  score: number
  skills: Record<SkillId, number | null>
  phases: PhaseStat[]
  themes: ThemeStat[]
  openings: Bucket[]
  speeds: Bucket[]
  hours: Bucket[]
  timeTrouble: { games: number; withClock: number; errorsInTrouble: number; errors: number; lostOnTime: number }
  conversion: { chances: number; won: number }
  defense: { chances: number; saved: number }
  trend: TrendPoint[]
  improved: { theme: string; label: string; before: number; after: number }[]
  brilliants: Brilliant[]
  records: Records
  weaknesses: Weakness[]
}

export const THEME_LABELS: Record<string, { allowed: string; missed: string; label: string }> = {
  hangingPiece: { label: t('Piezas colgadas'), allowed: t('Piezas que dejaste sin defensa'), missed: t('Piezas sueltas que no capturaste') },
  fork: { label: t('Ataques dobles'), allowed: t('Ataques dobles que permitiste'), missed: t('Ataques dobles que no viste') },
  mate: { label: t('Mates'), allowed: t('Mates que permitiste'), missed: t('Mates que no viste') },
  backRankMate: { label: t('Mate del pasillo'), allowed: t('Mates del pasillo en contra'), missed: t('Mates del pasillo no vistos') },
  promotion: { label: t('Coronaciones'), allowed: t('Coronaciones que permitiste'), missed: t('Coronaciones no aprovechadas') },
  material: { label: t('Material'), allowed: t('Material perdido en combinaciones'), missed: t('Combinaciones ganadoras no vistas') },
  positional: { label: t('Juego posicional'), allowed: t('Empeorar la posición sin táctica'), missed: t('Mejores planes no encontrados') },
}

const pts = (g: ImportedGame) => {
  const white = g.userColor === 'white'
  if (g.result === '1-0') return white ? 1 : 0
  if (g.result === '0-1') return white ? 0 : 1
  return 0.5
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const isError = (m: MoveReview) => m.cls === 'mistake' || m.cls === 'blunder' || m.cls === 'miss'
const userColor = (g: ImportedGame) => (g.userColor === 'white' ? 'w' : 'b')
const ownMoves = (r: ReviewedGame) => r.review.moves.filter((m) => m.color === userColor(r.game))
const ownSummary = (r: ReviewedGame) => (r.game.userColor === 'white' ? r.review.white : r.review.black)

function bucketize(list: ReviewedGame[], keyOf: (r: ReviewedGame) => [string, string] | null): Bucket[] {
  const map = new Map<string, { label: string; rs: ReviewedGame[] }>()
  for (const r of list) {
    const k = keyOf(r)
    if (!k) continue
    const b = map.get(k[0]) ?? { label: k[1], rs: [] }
    b.rs.push(r)
    map.set(k[0], b)
  }
  return [...map.entries()]
    .map(([key, b]) => ({
      key,
      label: b.label,
      games: b.rs.length,
      score: mean(b.rs.map((r) => pts(r.game))),
      accuracy: mean(b.rs.map((r) => ownSummary(r).accuracy)),
      errorsPerGame: mean(b.rs.map((r) => ownMoves(r).filter(isError).length)),
    }))
    .sort((a, b) => b.games - a.games)
}

/** Familia de apertura: el nombre antes de ':' (p. ej. "Sicilian Defense"). */
export function openingFamily(name?: string): string | null {
  if (!name) return null
  return name.split(':')[0].trim() || null
}

const SPEED_NAMES: Record<string, string> = {
  bullet: t('Bala'),
  blitz: 'Blitz',
  rapid: t('Rápidas'),
  classical: t('Clásicas'),
  correspondence: t('Por correspondencia'),
  daily: t('Diarias'),
}

function hourBucket(ts: number): [string, string] {
  const h = new Date(ts).getHours()
  if (h < 6) return ['0', t('Madrugada (0–6 h)')]
  if (h < 12) return ['1', t('Mañana (6–12 h)')]
  if (h < 18) return ['2', t('Tarde (12–18 h)')]
  return ['3', t('Noche (18–24 h)')]
}

/** Puntuación 0..100 de una proporción con pocos datos: se acerca a 50 si hay pocas muestras. */
function shrink(p: number, n: number, k = 3): number {
  return Math.round(100 * ((p * n + 0.5 * k) / (n + k)))
}

export function buildReport(list: ReviewedGame[]): Report {
  // Desde otra posición inicial (960, con ventaja…), las fases, las aperturas y la conversión no dicen lo mismo.
  const all = list.filter((r) => r.review.moves.length > 0 && !r.game.startFen).sort((a, b) => a.game.playedAt - b.game.playedAt)
  const own = all.flatMap(ownMoves)
  const accs = new Map(all.flatMap(({ review }) => moveAccuracies(review).map((a, i) => [review.moves[i], a] as const)))

  // Fases.
  const phases: PhaseStat[] = (['opening', 'middlegame', 'endgame'] as Phase[]).map((phase) => {
    const ms = own.filter((m) => m.phase === phase && m.cls !== 'book')
    return {
      phase,
      moves: ms.length,
      accuracy: gameAccuracy(ms.map((m) => accs.get(m)!)),
      errorRate: ms.length ? (10 * ms.filter(isError).length) / ms.length : 0,
    }
  })

  // Temas tácticos.
  const tmap = new Map<string, ThemeStat>()
  const bump = (t: string, k: 'allowed' | 'missed') => {
    const base = t.startsWith('mateIn') ? 'mate' : t
    if (!THEME_LABELS[base]) return
    const s = tmap.get(base) ?? { theme: base, label: THEME_LABELS[base].label, allowed: 0, missed: 0 }
    s[k]++
    tmap.set(base, s)
  }
  for (const m of own.filter(isError)) {
    new Set(m.allowed.map((t) => (t.startsWith('mateIn') ? 'mate' : t))).forEach((t) => bump(t, 'allowed'))
    new Set(m.missed.map((t) => (t.startsWith('mateIn') ? 'mate' : t))).forEach((t) => bump(t, 'missed'))
  }
  const themes = [...tmap.values()].sort((a, b) => b.allowed + b.missed - (a.allowed + a.missed))

  // Tiempo.
  const withClock = all.filter((r) => ownMoves(r).some((m) => m.clock !== undefined))
  const troubleGames = withClock.filter((r) => ownMoves(r).some((m) => m.timeTrouble))
  const clockErrors = withClock.flatMap(ownMoves).filter(isError)
  const lostOnTime = all.filter((r) => r.game.termination === 'timeout' && pts(r.game) === 0).length
  const timeTrouble = {
    games: troubleGames.length,
    withClock: withClock.length,
    errorsInTrouble: clockErrors.filter((m) => m.timeTrouble).length,
    errors: clockErrors.length,
    lostOnTime,
  }

  // Conversión y defensa (probabilidad del usuario a lo largo de la partida).
  const conv = { chances: 0, won: 0 }
  const def = { chances: 0, saved: 0 }
  for (const r of all) {
    const wps = r.review.moves.map((m) => (r.game.userColor === 'white' ? m.wpWhite : 1 - m.wpWhite))
    const p = pts(r.game)
    if (Math.max(...wps) >= 0.85) {
      conv.chances++
      conv.won += p
    }
    if (Math.min(...wps) <= 0.15) {
      def.chances++
      def.saved += p > 0 ? 1 : 0
    }
  }

  // Habilidades (radar). Con menos datos que el mínimo (MIN) la habilidad sale sin valor: no se juzga con 2 casos (M-02).
  const tacticalSpots = own.filter((m) => (m.gap ?? 0) >= 0.1 || m.missed.some((t) => t !== 'positional'))
  const found = tacticalSpots.filter((m) => ['best', 'great', 'brilliant', 'excellent'].includes(m.cls)).length
  const tacErrors = own.filter((m) => isError(m) && [...m.allowed, ...m.missed].some((t) => t !== 'positional')).length
  const ph = (p: Phase) => phases.find((x) => x.phase === p)!
  const skills: Record<SkillId, number | null> = {
    opening: ph('opening').moves >= MIN.phaseMoves ? Math.round(ph('opening').accuracy) : null,
    tactics: found + tacErrors >= MIN.situations ? shrink(found / (found + tacErrors), found + tacErrors) : null,
    endgame: ph('endgame').moves >= MIN.phaseMoves ? Math.round(ph('endgame').accuracy) : null,
    conversion: conv.chances >= MIN.conversion ? shrink(conv.won / conv.chances, conv.chances) : null,
    defense: def.chances >= MIN.situations ? shrink(def.saved / def.chances, def.chances) : null,
    time: withClock.length >= MIN.clockGames
      ? Math.max(0, Math.round(100 - 60 * (troubleGames.length / withClock.length) - 80 * (lostOnTime / withClock.length)))
      : null,
  }

  // Evolución.
  const regular = all.filter((r) => isRegular(r.game))
  const trend: TrendPoint[] = regular.map((r) => ({
    gameId: r.game.id,
    playedAt: r.game.playedAt,
    accuracy: ownSummary(r).accuracy,
    rating: r.game.userColor === 'white' ? r.game.whiteRating : r.game.blackRating,
  }))
  const half = Math.floor(all.length / 2)
  const rate = (rs: ReviewedGame[], t: string) =>
    rs.length ? rs.flatMap(ownMoves).filter((m) => isError(m) && [...m.allowed, ...m.missed].some((x) => (x.startsWith('mateIn') ? 'mate' : x) === t)).length / rs.length : 0
  const improved =
    all.length >= 6
      ? themes
          .map((t) => ({ theme: t.theme, label: t.label, before: rate(all.slice(0, half), t.theme), after: rate(all.slice(half), t.theme) }))
          .filter((x) => x.before - x.after >= 0.2)
      : []

  // Brillantes y récords.
  const brilliants: Brilliant[] = regular.flatMap((r) =>
    ownMoves(r)
      .filter((m) => m.cls === 'brilliant')
      .map((m) => ({
        gameId: r.game.id,
        ply: m.ply,
        san: m.san,
        fenBefore: m.fenBefore,
        uci: m.uci,
        color: m.color,
        playedAt: r.game.playedAt,
        opponent: r.game.userColor === 'white' ? r.game.black : r.game.white,
      })),
  )
  const records: Records = {}
  for (const r of regular) {
    const s = ownSummary(r)
    const id = r.game.id
    // M-17: los récords de calidad piden un mínimo de jugadas propias fuera de teoría.
    const substantial = ownPlayed(r.game, r.review) >= MIN_OWN_MOVES
    if (substantial && (!records.bestAccuracy || s.accuracy > records.bestAccuracy.accuracy)) records.bestAccuracy = { gameId: id, accuracy: s.accuracy }
    if (s.counts.brilliant && (!records.mostBrilliants || s.counts.brilliant > records.mostBrilliants.count))
      records.mostBrilliants = { gameId: id, count: s.counts.brilliant }
    const oppRating = r.game.userColor === 'white' ? r.game.blackRating : r.game.whiteRating
    if (pts(r.game) === 1) {
      if (oppRating && (!records.bestWinVs || oppRating > records.bestWinVs.rating)) records.bestWinVs = { gameId: id, rating: oppRating }
      const n = Math.ceil(r.review.moves.length / 2)
      if (!records.longestWin || n > records.longestWin.moves) records.longestWin = { gameId: id, moves: n }
    }
    const errors = ownMoves(r).filter((m) => ERROR_CLASSES.includes(m.cls)).length
    if (substantial && (!records.cleanest || errors < records.cleanest.errors)) records.cleanest = { gameId: id, errors }
  }

  const report: Report = {
    games: all.length,
    moves: own.length,
    accuracy: mean(all.map((r) => ownSummary(r).accuracy)),
    score: mean(all.map((r) => pts(r.game))),
    skills,
    phases,
    themes,
    openings: bucketize(all, (r) => {
      const f = openingFamily(r.game.opening)
      return f ? [`${r.game.userColor}:${f}`, `${openingName(f)} (${r.game.userColor === 'white' ? t('blancas') : t('negras')})`] : null
    }),
    speeds: bucketize(all, (r) => (r.game.speed ? [r.game.speed, SPEED_NAMES[r.game.speed] ?? r.game.speed] : null)),
    hours: bucketize(all, (r) => hourBucket(r.game.playedAt)).sort((a, b) => a.key.localeCompare(b.key)),
    timeTrouble,
    conversion: conv,
    defense: def,
    trend,
    improved,
    brilliants,
    records,
    weaknesses: [],
  }
  report.weaknesses = findWeaknesses(report)
  return report
}

/**
 * Muestra mínima para sacar una conclusión (M-02): con menos, la métrica o la debilidad no aparece.
 * `situations`: casos tácticos, mates, posiciones perdidas…; `phaseMoves`: tus jugadas en esa fase.
 */
export const MIN = { situations: 5, themeCases: 3, mateCases: 2, phaseMoves: 40, conversion: 3, clockGames: 5 }

/** Debilidades ordenadas por gravedad, con temas de puzzles y pilar del curso para trabajarlas. */
export function findWeaknesses(r: Report): Weakness[] {
  if (!r.games) return []
  const out: Weakness[] = []
  const perGame = (n: number) => n / r.games
  const th = (id: string) => r.themes.find((x) => x.theme === id)
  const hang = th('hangingPiece')
  if (hang && hang.allowed + hang.missed >= MIN.themeCases) {
    out.push({
      id: 'hangingPiece',
      label: t('Piezas colgadas'),
      detail: t('Antes de mover, mira qué pieza tuya (o del rival) no está defendida.'),
      severity: Math.min(1, perGame(hang.allowed + hang.missed) / 1.5),
      themes: ['hangingPiece'],
      pillar: 'TAC',
    })
  }
  const fork = th('fork')
  if (fork && fork.allowed + fork.missed >= MIN.themeCases) {
    out.push({
      id: 'fork',
      label: t('Ataques dobles'),
      detail: t('Vigila cuándo una sola pieza puede atacar dos a la vez, las tuyas y las del rival.'),
      severity: Math.min(1, perGame(fork.allowed + fork.missed) / 1),
      themes: ['fork'],
      pillar: 'TAC',
    })
  }
  const mate = th('mate')
  if (mate && mate.missed >= MIN.mateCases) {
    out.push({
      id: 'mateMissed',
      label: t('Mates que no ves'),
      detail: mate.missed === 1 ? t('Una vez tuviste mate y no lo diste.') : t('{n} veces tuviste mate y no lo diste.', { n: mate.missed }),
      severity: Math.min(1, perGame(mate.missed) / 0.5),
      themes: ['mateIn2', 'mateIn1', 'mateIn3'],
      pillar: 'TAC',
    })
  }
  if (mate && mate.allowed >= MIN.mateCases) {
    out.push({
      id: 'mateAllowed',
      label: t('Amenazas de mate que no ves'),
      detail: mate.allowed === 1 ? t('Permitiste mate una vez.') : t('Permitiste mate {n} veces.', { n: mate.allowed }),
      severity: Math.min(1, perGame(mate.allowed) / 0.4),
      themes: ['defensiveMove', 'mateIn2'],
      pillar: 'CAL',
    })
  }
  const mat = th('material')
  if (mat && mat.allowed + mat.missed >= MIN.themeCases) {
    out.push({
      id: 'combinations',
      label: t('Combinaciones'),
      detail: t('Se te escapan jugadas que ganan material: mira primero jaques, capturas y amenazas.'),
      severity: Math.min(1, perGame(mat.allowed + mat.missed) / 1.5),
      themes: ['discoveredAttack', 'pin', 'skewer', 'deflection'],
      pillar: 'CAL',
    })
  }
  const op = r.phases.find((p) => p.phase === 'opening')!
  const eg = r.phases.find((p) => p.phase === 'endgame')!
  const mg = r.phases.find((p) => p.phase === 'middlegame')!
  if (op.moves >= MIN.phaseMoves && (op.accuracy < 70 || op.errorRate > 0.8)) {
    const worst = r.openings.filter((o) => o.games >= 2).sort((a, b) => a.score - b.score)[0]
    out.push({
      id: 'opening',
      label: t('Apertura'),
      detail:
        t('Precisión en la apertura {pct} %', { pct: Math.round(op.accuracy) }) +
        (worst ? t('; tu peor apertura: {name} ({pct} % de puntos)', { name: worst.label, pct: Math.round(worst.score * 100) }) : '') +
        '.',
      severity: Math.min(1, Math.max(0, (76 - op.accuracy) / 40) + op.errorRate / 4),
      themes: ['opening'],
      pillar: 'EST',
    })
  }
  if (eg.moves >= MIN.phaseMoves && eg.accuracy < mg.accuracy - 6) {
    out.push({
      id: 'endgame',
      label: t('Finales'),
      detail: t('Precisión en finales {eg} % frente a {mg} % en el medio juego.', { eg: Math.round(eg.accuracy), mg: Math.round(mg.accuracy) }),
      severity: Math.min(1, (mg.accuracy - eg.accuracy) / 30),
      themes: ['endgame', 'rookEndgame', 'pawnEndgame'],
      pillar: 'FIN',
    })
  }
  if (r.conversion.chances >= MIN.conversion && r.conversion.won / r.conversion.chances < 0.8) {
    out.push({
      id: 'conversion',
      label: t('Aprovechar la ventaja'),
      detail: t('Ganaste {won} de {n} partidas en las que ibas claramente mejor.', { won: Math.round(r.conversion.won), n: r.conversion.chances }),
      severity: Math.min(1, (0.9 - r.conversion.won / r.conversion.chances) * 1.5),
      themes: ['advantage', 'crushing'],
      pillar: 'MED',
    })
  }
  if (r.defense.chances >= MIN.situations && r.defense.saved / r.defense.chances < 0.15) {
    out.push({
      id: 'defense',
      label: t('Defensa en posiciones malas'),
      detail: t('Salvaste {saved} de {n} partidas en las que ibas claramente peor.', { saved: r.defense.saved, n: r.defense.chances }),
      severity: 0.35,
      themes: ['defensiveMove', 'equality'],
      pillar: 'CAL',
    })
  }
  const tt = r.timeTrouble
  if (tt.withClock >= MIN.clockGames && (tt.games / tt.withClock >= 0.3 || tt.lostOnTime >= 2)) {
    const share = tt.errors ? Math.round((100 * tt.errorsInTrouble) / tt.errors) : 0
    out.push({
      id: 'time',
      label: t('Apuros de tiempo'),
      detail:
        t('Te quedas sin tiempo en {games} de {clock} partidas', { games: tt.games, clock: tt.withClock }) +
        (tt.lostOnTime ? t(', pierdes {n} por tiempo', { n: tt.lostOnTime }) : '') +
        t('; {pct} % de tus errores llegan con poco reloj.', { pct: share }),
      severity: Math.min(1, tt.games / tt.withClock + tt.lostOnTime / tt.withClock),
      themes: ['short', 'oneMove'],
      pillar: 'ANA',
    })
  }
  return out.filter((w) => w.severity > 0.05).sort((a, b) => b.severity - a.severity)
}

/** Puzzles propios: errores graves y oportunidades perdidas del usuario. */
export function mistakePuzzles(g: ImportedGame, review: GameReview, now = Date.now()): MistakePuzzle[] {
  const me = userColor(g)
  return review.moves
    .filter((m) => m.color === me && (m.cls === 'blunder' || m.cls === 'miss') && m.bestUci && m.bestUci !== m.uci)
    .map((m) => ({
      id: `${g.id}#${m.ply}`,
      gameId: g.id,
      ply: m.ply,
      fen: m.fenBefore,
      color: g.userColor,
      best: m.bestUci!,
      bestPv: m.bestPv,
      played: m.uci,
      cls: m.cls as MistakePuzzle['cls'],
      themes: [...new Set([...m.missed, ...m.allowed])],
      phase: m.phase,
      createdAt: now,
    }))
}
