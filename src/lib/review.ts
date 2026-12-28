import { Chess, type Move, type PieceSymbol, type Square } from './chessjs.ts'
import { playUci, uciLineToSan } from './chess.ts'
import { decimal } from './format.ts'
import { localSan } from './openings.ts'
import { keyMoments } from './keyMoments.ts'
import { evenTrade, lineBalance, materialCost, moveIdea, piecesText, preventIdea, type Idea } from './moveWhy.ts'
import { extraFact, planAfter, planText } from './moveFacts.ts'
import { positionalCause } from './posCause.ts'
import { t } from '../i18n/index.ts'

/**
 * Revisión de partidas: clasificación de jugadas, precisión y explicaciones.
 *
 * Algoritmo propio basado en la probabilidad de victoria (expectativa de puntos, 0..1) del bando
 * que mueve. La pérdida de una jugada es la diferencia entre la probabilidad con la mejor jugada
 * (según Stockfish) y la probabilidad tras la jugada hecha. Todo es puro: recibe las evaluaciones
 * ya calculadas, así se puede probar sin motor y reutilizar en Node (scripts/analyze-user.ts).
 */

/**
 * Cambia al subir umbrales o fórmulas. Lo ya analizado con otra versión sigue valiendo: actualizar la app nunca lo
 * rehace sola (tarda y gasta batería); se puede pedir en los ajustes del análisis.
 */
export const REVIEW_VERSION = 13

export type MoveClass =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  /** Solo había una jugada legal: no se juzga ni cuenta para la precisión. */
  | 'forced'
  /** «Complicado» (!?): Buena o Imprecisión que plantea al rival un problema con una sola respuesta buena. */
  | 'tricky'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder'

export const CLASS_ORDER: MoveClass[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'tricky',
  'book',
  'forced',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]

/**
 * Nombre, signo y color de cada clase. `color` es el relleno del icono (`MoveBadge`, gráfico); `ink` es el color para
 * TEXTO: `light-dark(tinta oscura, tinta clara)`, que el navegador resuelve con el `color-scheme` del modo (claro u
 * oscuro, ver `ui/theme.ts`). Las dos tintas llegan a 4,5:1 sobre el papel de Cuaderno, el blanco de Arcade claro y
 * los fondos oscuros de los dos temas (los colores de relleno se quedaban en 1,7–4 sobre los fondos claros).
 */
export const CLASS_INFO: Record<MoveClass, { name: string; symbol: string; color: string; ink: string }> = {
  brilliant: { name: t('Brillante'), symbol: '!!', color: '#22c3c9', ink: 'light-dark(#0a7377, #22c3c9)' },
  great: { name: t('Gran jugada'), symbol: '!', color: '#5b8def', ink: 'light-dark(#2f5fc4, #6f9cf5)' },
  best: { name: t('Mejor'), symbol: '★', color: '#4caf50', ink: 'light-dark(#2b762f, #4caf50)' },
  excellent: { name: t('Excelente'), symbol: '👍', color: '#8bc34a', ink: 'light-dark(#47751b, #8bc34a)' },
  good: { name: t('Buena'), symbol: '✓', color: '#9aa88a', ink: 'light-dark(#5a6a4a, #9aa88a)' },
  book: { name: t('Teoría'), symbol: '📖', color: '#b08d57', ink: 'light-dark(#7a5a2b, #c9a46b)' },
  tricky: { name: t('Complicado'), symbol: '!?', color: '#a46ad8', ink: 'light-dark(#7b3fb0, #bf8ff0)' },
  forced: { name: t('Forzada'), symbol: '—', color: '#7d8590', ink: 'light-dark(#555b64, #9aa1ab)' },
  inaccuracy: { name: t('Imprecisión'), symbol: '?!', color: '#e6c229', ink: 'light-dark(#836500, #e6c229)' },
  mistake: { name: t('Error'), symbol: '?', color: '#f08a24', ink: 'light-dark(#ac4c00, #f08a24)' },
  miss: { name: t('Oportunidad perdida'), symbol: '✕', color: '#e2557b', ink: 'light-dark(#b8285a, #f07a9a)' },
  blunder: { name: t('Error grave'), symbol: '??', color: '#e53935', ink: 'light-dark(#c62828, #ff6b66)' },
}

/** Clases que cuentan como fallo del jugador. */
export const ERROR_CLASSES: MoveClass[] = ['inaccuracy', 'mistake', 'miss', 'blunder']

// ---------- Probabilidad de victoria ----------

export interface Score {
  /** Centipeones desde el bando que mueve. */
  cp?: number
  /** Mate en N desde el bando que mueve (negativo: recibe mate; 0: ya está mateado). */
  mate?: number
}

export interface EngineLine extends Score {
  /** Variante principal en UCI. */
  pv: string[]
}

/** Evaluación de una posición: líneas ordenadas (multipv 1, 2…), desde el bando que mueve. */
export interface PositionEval {
  lines: EngineLine[]
  /** Profundidad alcanzada (un tope puede cortar antes de la pedida). Todas las líneas son de esa misma. */
  depth: number
  /** La jugada hecha, buscada desde esta misma posición y a la misma profundidad, si no está entre las líneas. */
  played?: EngineLine
}

/** Expectativa de puntos (0..1) del bando que mueve. Curva logística sobre centipeones. */
export function winProb(s: Score): number {
  if (s.mate !== undefined) return s.mate > 0 ? 1 : 0
  const cp = Math.max(-2000, Math.min(2000, s.cp ?? 0))
  return 1 / (1 + Math.exp(-0.00368208 * cp))
}

/**
 * Umbrales de la clasificación en un solo sitio (los scripts de calibración los cambian para barrerlos; la app no).
 * Ver «Análisis de partidas — arreglo» en docs/STATUS.md y `npm run eval:review`.
 */
export const TUNING = {
  /** Pendiente de la curva de puntos esperados por rating: clamp(base + R·slope, min, max). */
  rfBase: 1.5,
  rfSlope: 0,
  rfMin: 1.5,
  rfMax: 1.5,
  /** Centipeones máximos (±) para los puntos esperados de la clasificación. */
  cpClamp: 1000,
  /** Pérdida máxima de cada clase (Mejor, Excelente, Buena, Imprecisión, Error; más = Error grave). */
  best: 0.002,
  excellent: 0.03,
  good: 0.05,
  inaccuracy: 0.09,
  mistake: 0.25,
  /** Error grave solo si quedas por debajo de esto (si no, Error). */
  blunderBelow: 0.5,
  /** Error grave solo si cuesta al menos este material (peones) frente a la mejor, o permite mate (si no, Error). */
  blunderMaterial: 1,
  /** Oportunidad perdida: regalo mínimo del rival (`isGift`), «ya ganado» (winProb) y EP mínimo tras la jugada. */
  missGift: 0.1,
  missWon: 0.97,
  missAfter: 0.3,
  /** Brillante: pérdida máxima, EP mínimo después y «ya ganado» (winProb de la 2.ª línea: 0,901 es +6; 0,93, +7). */
  brilliantLoss: 0.05,
  brilliantAfter: 0.5,
  brilliantDecided: 0.901,
  /** «Ya ganado» si se entrega la propia pieza que se mueve (y no otra que se deja en prise): se pide menos. */
  brilliantDecidedActive: 0.93,
  /** Y por debajo de 2000, si además es la mejor jugada (+8): Chess.com es más generoso con los niveles más bajos. */
  brilliantDecidedLow: 0.95,
  /**
   * Pieza regalada (`isGiveaway`): centipeones que cuesta la entrega frente a la mejor, y los que tiene que costarle al
   * rival tomarla para que sea un sacrificio que funciona.
   */
  giveawayLoss: 50,
  giveawayTrap: 100,
  /** ¿Cuenta como sacrificio dejar en prise una pieza que ya estaba atacada (y se podía salvar)? */
  keepHanging: true,
  /** Gran jugada: hueco mínimo con la 2.ª línea (desde 1200 y por debajo) y EP mínimo después. */
  greatGap: 0.09,
  greatGapLow: 0.08,
  greatAfter: 0.4,
  greatDecided: 0.93,
  /** «Complicado» admite también un Error si pierde menos que esto. */
  trickyLoss: 0.1,
}

/** Rating que se supone cuando no se conoce el del jugador. */
export const DEFAULT_RATING = 1000

/**
 * Pendiente de la curva de puntos esperados según el rating de quien mueve (`TUNING`). Hasta la v3 era más plana a
 * nivel bajo (×0,7 a 400, ×1 a 1000, ×1,25 desde 1500), pero con 3 655 jugadas de Chess.com de 500 a 3400 eso
 * escondía errores de los principiantes (bajo 1000 marcábamos 62 errores donde Chess.com marca 111). Ahora es ×1,5
 * para todos: es la que más acierta (×1 55,8 %, ×1,25 58,1 %, ×1,5 58,8 %; más empinada sobran errores graves).
 */
export function ratingFactor(rating = DEFAULT_RATING): number {
  return Math.max(TUNING.rfMin, Math.min(TUNING.rfMax, TUNING.rfBase + rating * TUNING.rfSlope))
}

/**
 * Puntos esperados (0..1) del bando que mueve para la clasificación: como `winProb`, pero con cp limitado a ±1000
 * y la pendiente ajustada al rating del jugador (docs/investigacion-analisis.md §7.0).
 */
export function expectedPoints(s: Score, rating?: number): number {
  if (s.mate !== undefined) return s.mate > 0 ? 1 : 0
  const cp = Math.max(-TUNING.cpClamp, Math.min(TUNING.cpClamp, s.cp ?? 0))
  return 1 / (1 + Math.exp(-0.00368208 * ratingFactor(rating) * cp))
}

/** Precisión de una jugada (0..100) a partir de la pérdida de probabilidad (0..1). */
export function moveAccuracy(loss: number): number {
  const l = Math.max(0, loss) * 100
  return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * l) - 3.1669))
}

/**
 * Clasificación por pérdida (sin teoría, brillantes ni oportunidades perdidas), con los umbrales de `TUNING`:
 * Excelente hasta 0,03 (Fase 5: nuestro Stockfish lite a prof. 12 infla las pérdidas pequeñas), Imprecisión hasta
 * 0,09 (Fase 4 del plan 2; los «Error» de Chess.com tienen la mediana en 0,099 y con 0,10 salían como Imprecisión) y Error
 * grave desde 0,25 (probado de 0,20 a 0,35 en la Fase 5: ninguno mejora). Ver `npm run eval:review`.
 */
export function classByLoss(loss: number): MoveClass {
  if (loss <= TUNING.best) return 'best'
  if (loss <= TUNING.excellent) return 'excellent'
  if (loss <= TUNING.good) return 'good'
  if (loss <= TUNING.inaccuracy) return 'inaccuracy'
  if (loss <= TUNING.mistake) return 'mistake'
  return 'blunder'
}

/**
 * Clase de una jugada que pierde un mate propio o permite uno ajeno, cuando la pérdida de puntos engaña (tabla «Mate» de
 * docs/criterios-analisis.md). `undefined` = la decide la pérdida. Las dos evaluaciones, desde quien mueve.
 */
export function mateRule(before: Score, after: Score): MoveClass | undefined {
  const cp = after.cp ?? 0
  // Alargar mucho un mate sigue siendo ganar: nunca es un fallo (hasta 6 jugadas más, lo decide la pérdida: Excelente).
  if (before.mate !== undefined && before.mate > 0 && after.mate !== undefined && after.mate > 0 && after.mate - (before.mate - 1) > 6) return 'good'
  if (before.mate !== undefined && before.mate > 0 && after.mate === undefined) {
    if (before.mate <= 2) return 'miss'
    // Un mate largo que se escapa sin dejar de ganar de calle no es un fallo.
    if (cp >= (before.mate >= 5 ? 500 : 1000)) return 'good'
  }
  // Permitir un mate corto siempre es un fallo: Error si ya perdías por más de 3, y si no, Error grave.
  if (before.mate === undefined && after.mate !== undefined && after.mate < 0 && after.mate >= -3) return (before.cp ?? 0) < -300 ? 'mistake' : 'blunder'
  // Ya estaba perdido del todo: permitir un mate largo no cambia nada.
  if (before.mate === undefined && (before.cp ?? 0) <= -1000 && after.mate !== undefined && after.mate < -3) return 'good'
  return undefined
}

/**
 * ¿Fue un regalo la jugada anterior del rival? Lo es si falló de verdad (Error, Error grave u Oportunidad perdida; una
 * Imprecisión no basta) y con ello ganaste al menos `missGift` puntos esperados (`gain`). No aprovecharlo es Oportunidad perdida.
 */
export const isGift = (rival: MoveClass | undefined, gain: number): boolean => (rival === 'mistake' || rival === 'blunder' || rival === 'miss') && gain >= TUNING.missGift

/** ¿Cuesta material frente a la mejor jugada? Compara cómo acaban las dos líneas (`blunderMaterial`). */
export function costsMaterial(fen: string, playedPv: string[], bestPv: string[]): boolean {
  const net = (pv: string[]) => lineBalance(fen, pv)?.net ?? 0
  return net(bestPv) - net(playedPv) >= TUNING.blunderMaterial
}

// ---------- Material y motivos ----------

export const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
export const PIECE_NAME: Record<PieceSymbol, string> = { p: t('peón'), n: t('caballo'), b: t('alfil'), r: t('torre'), q: t('dama'), k: t('rey') }
/** La pieza con su artículo: «el caballo», «la torre». */
export const THE_PIECE: Record<PieceSymbol, string> = { p: t('el peón'), n: t('el caballo'), b: t('el alfil'), r: t('la torre'), q: t('la dama'), k: t('el rey') }

/** Material de un bando (peón 1, pieza menor 3, torre 5, dama 9). */
export function material(chess: Chess, color: 'w' | 'b'): number {
  let m = 0
  for (const row of chess.board()) for (const p of row) if (p && p.color === color) m += VALUE[p.type]
  return m
}

/** Material sin peones ni reyes de los dos bandos (para la fase). */
function pieceMaterial(chess: Chess): number {
  let m = 0
  for (const row of chess.board()) for (const p of row) if (p && p.type !== 'p') m += VALUE[p.type]
  return m
}

export type Phase = 'opening' | 'middlegame' | 'endgame'
export const PHASE_NAMES: Record<Phase, string> = { opening: t('Apertura'), middlegame: t('Medio juego'), endgame: t('Final') }

/** Fase de la posición: final si queda poco material de piezas; apertura las 12 primeras jugadas. */
export function phaseOf(fen: string, ply: number): Phase {
  const chess = new Chess(fen)
  if (pieceMaterial(chess) <= 26) return 'endgame'
  return ply < 24 ? 'opening' : 'middlegame'
}

/**
 * Mayor pérdida que puede sufrir `color` en una captura inmediata: valor de la pieza si no está
 * defendida, o valor menos el del atacante más barato si lo está.
 */
export function hangingValue(chess: Chess, color: 'w' | 'b'): { value: number; square?: Square } {
  const enemy = color === 'w' ? 'b' : 'w'
  let best: { value: number; square?: Square } = { value: 0 }
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p || p.color !== color || p.type === 'k') continue
      const attackers = chess.attackers(p.square, enemy)
      if (!attackers.length) continue
      const cheapest = Math.min(...attackers.map((s) => VALUE[chess.get(s)!.type] || 100))
      const defended = chess.attackers(p.square, color).length > 0
      const v = defended ? VALUE[p.type] - cheapest : VALUE[p.type]
      if (v > best.value) best = { value: v, square: p.square }
    }
  }
  return best
}

/** Piezas valiosas (≥ 3 o el rey) del otro bando atacadas por la pieza en `sq`, de más a menos valor (el rey, primero). */
export function attackTargets(chess: Chess, sq: Square): { sq: Square; type: PieceSymbol }[] {
  const piece = chess.get(sq)
  if (!piece) return []
  const victim = piece.color === 'w' ? 'b' : 'w'
  const out: { sq: Square; type: PieceSymbol }[] = []
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p || p.color !== victim) continue
      if (p.type !== 'k' && VALUE[p.type] < 3) continue
      if (p.type !== 'k' && VALUE[p.type] <= VALUE[piece.type] && chess.attackers(p.square, victim).length) continue
      if (chess.attackers(p.square, piece.color).includes(sq)) out.push({ sq: p.square, type: p.type })
    }
  }
  return out.sort((a, b) => pieceValue(b.type) - pieceValue(a.type))
}
const forkTargets = (chess: Chess, sq: Square): number => attackTargets(chess, sq).length

// ---------- Intercambio estático legal (SEE) ----------

/** Capturas legales sobre `sq` del bando al que le toca (sin coronar a menos de dama). */
function capturesOn(chess: Chess, sq: Square): Move[] {
  // Se prueba solo la captura de cada pieza que ataca la casilla: con `moves()`, la revisión tardaba varias veces más.
  return chess.attackers(sq, chess.turn()).flatMap((from) => {
    try {
      const m = chess.move({ from, to: sq, promotion: 'q' })
      chess.undo()
      return m.captured && !m.isEnPassant() ? [m] : []
    } catch {
      return [] // clavada, o el rey entraría en jaque
    }
  })
}

export const pieceValue = (t: PieceSymbol) => (t === 'k' ? 100 : VALUE[t])

/**
 * Material que gana el bando al que le toca si inicia el intercambio en `sq` (≥ 0). Solo usa capturas legales
 * (una pieza clavada al rey o un rey que entraría en jaque no capturan) y en cada paso la pieza más barata;
 * cada bando puede dejar de capturar.
 */
export function seeGain(chess: Chess, sq: Square): number {
  const target = chess.get(sq)
  if (!target) return 0
  const caps = capturesOn(chess, sq)
  if (!caps.length) return 0
  const m = caps.reduce((a, b) => (pieceValue(b.piece) < pieceValue(a.piece) ? b : a))
  chess.move(m)
  const back = seeGain(chess, sq)
  chess.undo()
  return Math.max(0, pieceValue(target.type) - back)
}

/**
 * La misma posición con el turno cambiado (jugada nula); null si quien tendría que pasar está en jaque: no puede pasar, y
 * el otro bando «amenazaría» comerse el rey o piezas que la respuesta al jaque va a salvar.
 */
export function nullMove(fen: string): Chess | null {
  try {
    if (new Chess(fen).isCheck()) return null
    const f = fen.split(' ')
    f[1] = f[1] === 'w' ? 'b' : 'w'
    f[3] = '-'
    return new Chess(f.join(' '))
  } catch {
    return null
  }
}

/** Piezas de `color` (sin el rey) que el rival puede ganar si le toca: casilla, pieza y ganancia SEE. */
export function enPrise(chess: Chess, color: 'w' | 'b'): { sq: Square; type: PieceSymbol; gain: number }[] {
  const enemy = color === 'w' ? 'b' : 'w'
  const pos = chess.turn() === enemy ? chess : nullMove(chess.fen())
  if (!pos) return []
  const out: { sq: Square; type: PieceSymbol; gain: number }[] = []
  for (const row of pos.board())
    for (const p of row) {
      if (!p || p.color !== color || p.type === 'k' || !pos.attackers(p.square, enemy).length) continue
      const gain = seeGain(pos, p.square)
      if (gain > 0) out.push({ sq: p.square, type: p.type, gain })
    }
  return out
}

/** ¿Tiene el bando al que le toca un mate en 1? */
export function hasMateIn1(chess: Chess): boolean {
  // La notación ya marca el mate con «#»: sale mucho más barato que construir y probar cada jugada.
  return chess.moves().some((san) => san.endsWith('#'))
}

export interface Sacrifice {
  /** Casilla y pieza que se entrega. */
  square: Square
  piece: PieceSymbol
  /** Material que gana el rival si la toma (SEE). */
  gain: number
}

/**
 * Sacrificio real de la jugada `move` (de `before` a `after`, le toca al rival) según §7.2: una pieza propia (no
 * rey) que el rival gana con capturas legales (SEE ≥ `minGain`), que vale más que lo capturado y que no es un
 * simple canje. Se descartan las piezas que ya estaban igual de colgadas antes (salvo la movida), la pieza movida
 * que estaba atrapada (desperado) y las que el rival no puede tomar sin dejar otra igual de valiosa en prise.
 * Salir de un jaque nunca es un sacrificio.
 */
export function findSacrifice(before: Chess, move: Move, after: Chess, minGain = 2, prevFen?: string): Sacrifice | null {
  if (before.isCheck() || after.isCheckmate() || move.promotion) return null
  const me = move.color
  const captured = move.captured ? VALUE[move.captured] : 0
  // Primero lo que decide casi siempre: si no queda ninguna pieza en prise, no hay nada más que mirar (calcularlo pesa).
  const left = enPrise(after, me).filter((p) => p.gain >= minGain && VALUE[p.type] > captured)
  if (!left.length) return null
  const prevGain = new Map(enPrise(before, me).map((p) => [p.sq, p.gain]))
  // Piezas que ya estaban en prise antes de la jugada anterior del rival: dejarlas no es un sacrificio nuevo.
  const prev = prevFen ? new Chess(prevFen) : null
  const olderGain = new Map(prev ? enPrise(prev, me).map((p) => [p.sq, p.gain]) : [])
  const calm = ![...olderGain.values()].some((g) => g >= 2)
  let best: Sacrifice | null = null
  for (const p of left) {
    const moved = p.sq === move.to
    // Una pieza que ya estaba en prise solo cuenta si se podía salvar (dejarla es ignorar la amenaza a propósito).
    // Ignorar la amenaza (dejar en prise una pieza que el rival acaba de atacar, pudiendo salvarla) sí cuenta, como
    // 16...h4!! de 190174996786 en Chess.com.
    // Solo si no había ya otra pieza propia en prise (si no, es la continuación de un sacrificio anterior).
    const ignored = TUNING.keepHanging && !!prev && calm && (olderGain.get(p.sq) ?? 0) < p.gain && savable(before, p.sq, me)
    if (!moved && (prevGain.get(p.sq) ?? 0) >= p.gain && !ignored) continue
    // Canje: la torre come una menor, la ataca una sola menor y está defendida.
    if (moved && p.type === 'r' && captured === 3 && p.gain <= 2) continue
    if (!best || p.gain > best.gain) best = { square: p.sq, piece: p.type, gain: p.gain }
  }
  if (!best) return null
  // Desperado: la pieza movida estaba colgada y todas sus casillas eran malas.
  if (best.square === move.to && prevGain.has(move.from)) {
    const escapes = before.moves({ square: move.from, verbose: true }).filter((m) => {
      before.move(m)
      const hang = enPrise(before, me).find((x) => x.sq === m.to)
      before.undo()
      return !hang || hang.gain < 2
    })
    if (!escapes.length) return null
  }
  // Contraamenaza inmediata: tomar la pieza deja al rival con otra igual de valiosa en prise.
  const caps = capturesOn(after, best.square)
  const them = me === 'w' ? 'b' : 'w'
  const countered = caps.every((c) => {
    after.move(c)
    const hang = enPrise(after, them).filter((x) => x.sq !== best.square)
    after.undo()
    return hang.some((x) => x.gain >= VALUE[best.piece])
  })
  if (caps.length && countered) return null
  return best
}

/** Centipeones de una evaluación, con el mate como la mayor ventaja: para medir en peones lo que la curva aplasta. */
const pawnsOf = (s: Score): number => (s.mate !== undefined ? (s.mate > 0 ? 2000 : -2000) : Math.max(-2000, Math.min(2000, s.cp ?? 0)))

/**
 * ¿Es la pieza entregada en `sq` un regalo y no un sacrificio? Con mucha ventaja, perder una pieza casi no mueve los puntos
 * esperados, así que se mira en peones: es un regalo si la jugada cuesta al menos `giveawayLoss` frente a la mejor (`best`,
 * `after`: desde quien mueve) y no se ve que tomarla le salga mal al rival, porque permita mate en 1 o según el motor
 * (`reply`: la evaluación de `pos`, la posición de después).
 */
export function isGiveaway(best: Score, after: Score, pos: Chess, reply: PositionEval | undefined, sq: Square): boolean {
  if (pawnsOf(best) - pawnsOf(after) < TUNING.giveawayLoss) return false
  const caps = capturesOn(pos, sq)
  const mated = caps.every((c) => {
    pos.move(c)
    const mate = hasMateIn1(pos)
    pos.undo()
    return mate
  })
  if (caps.length && mated) return false
  const lines = reply?.lines ?? []
  if (!lines.length) return true
  // Si tomarla no está entre las respuestas analizadas, vale como mucho lo que la última de ellas.
  const takes = [...lines, ...(reply?.played ? [reply.played] : [])].filter((l) => l.pv[0]?.slice(2, 4) === sq)
  const take = takes.length ? Math.max(...takes.map(pawnsOf)) : pawnsOf(lines[lines.length - 1])
  return pawnsOf(lines[0]) - take < TUNING.giveawayTrap
}

/** ¿Tenía la pieza de `sq` alguna casilla donde dejaba de estar en prise (podía huir)? `before`: le toca a `me`. */
function savable(before: Chess, sq: Square, me: 'w' | 'b'): boolean {
  return before.moves({ square: sq, verbose: true }).some((m) => {
    before.move(m)
    const hang = enPrise(before, me).find((x) => x.sq === m.to)
    before.undo()
    return !hang || hang.gain < 2
  })
}

type Threat = 'sacrifice' | 'fork' | 'mate' | 'attack'

/** Amenazas tácticas que crea una jugada (para «Complicado», §7.4). `after`: le toca al rival. */
function threatsOf(before: Chess, move: Move, after: Chess): Set<Threat> {
  const out = new Set<Threat>()
  if (findSacrifice(before, move, after, 1)) out.add('sacrifice')
  if (forkTargets(after, move.to) >= 2) out.add('fork')
  const pass = nullMove(after.fen())
  if (pass) {
    if (hasMateIn1(pass)) out.add('mate')
    // La pieza movida ataca otra de más valor que ganaría si el rival no hace nada.
    const mover = VALUE[move.promotion ?? move.piece]
    for (const c of pass.moves({ verbose: true })) {
      if (c.from !== move.to || !c.captured || VALUE[c.captured] <= mover) continue
      if (seeGain(pass, c.to) >= 2) out.add('attack')
    }
  }
  return out
}

/** ¿Es la respuesta `uci` retirar hacia atrás (o de lado) una pieza atacada? Es lo primero que se mira: no hay trampa. */
function obviousRetreat(chess: Chess, uci: string | undefined): boolean {
  if (!uci) return false
  const forward = (Number(uci[3]) - Number(uci[1])) * (chess.turn() === 'w' ? 1 : -1)
  return forward <= 0 && enPrise(chess, chess.turn()).some((p) => p.sq === uci.slice(0, 2))
}

export interface Motifs {
  /** Etiquetas compatibles con los temas de puzzles de Lichess (+ 'material', 'positional'). */
  themes: string[]
  /** Mate en N para quien juega la línea, si lo hay. */
  mateIn?: number
  /** Material neto ganado por quien juega la línea en las primeras jugadas. */
  gain: number
  /** Primera jugada de la línea (SAN) y la pieza capturada, si aplica. */
  first?: Move
}

/**
 * Motivos tácticos de una línea de motor jugada desde `fen` por el bando que mueve:
 * mate, ataque doble, pieza colgada, coronación o ganancia de material.
 */
export function lineMotifs(fen: string, pv: string[], score?: Score): Motifs {
  const chess = new Chess(fen)
  const me = chess.turn()
  const them = me === 'w' ? 'b' : 'w'
  const balance = () => material(chess, me) - material(chess, them)
  const start = balance()
  const themes = new Set<string>()
  let first: Move | undefined
  let gain = 0
  const hangingBefore = hangingValue(chess, them)
  const plies = score?.mate !== undefined && score.mate > 0 ? Math.min(pv.length, score.mate * 2 - 1) : Math.min(pv.length, 4)
  for (let i = 0; i < plies; i++) {
    const m = playUci(chess, pv[i])
    if (!m) break
    if (i === 0) {
      first = m
      if (m.captured && hangingBefore.square === m.to && hangingBefore.value >= 2) themes.add('hangingPiece')
    }
    if (m.promotion && i % 2 === 0) themes.add('promotion')
    if (i % 2 === 0 && (i === 0 || i === 2) && forkTargets(chess, m.to) >= 2) themes.add('fork')
    if (i % 2 === 1) gain = Math.max(gain, balance() - start)
  }
  gain = Math.max(gain, balance() - start)
  let mateIn: number | undefined
  if (score?.mate !== undefined && score.mate > 0) {
    mateIn = score.mate
    themes.add('mate')
    if (mateIn <= 3) themes.add(`mateIn${mateIn}`)
    if (chess.isCheckmate()) {
      const k = chess.board().flat().find((p) => p && p.type === 'k' && p.color === chess.turn())
      const rank = k?.square[1]
      if (rank === '1' || rank === '8') {
        const checkers = chess.attackers(k!.square, me)
        if (checkers.some((s) => s[1] === rank && 'rq'.includes(chess.get(s)!.type))) themes.add('backRankMate')
      }
    }
  }
  if (!themes.size) themes.add(gain >= 2 ? 'material' : 'positional')
  else if (gain >= 2 && !themes.has('mate')) themes.add('material')
  return { themes: [...themes], mateIn, gain, first }
}

// ---------- Revisión ----------

export interface ReviewInput {
  gameId: string
  /** Jugadas en SAN. */
  moves: string[]
  startFen?: string
  /** Evaluaciones de cada posición: evals[i] es la posición antes de la jugada i (moves.length + 1). */
  evals: PositionEval[]
  /** Número de medias jugadas iniciales que son teoría. */
  bookPlies: number
  /** Segundos restantes tras cada media jugada, si se conocen. */
  clocks?: number[]
  /** Tiempo inicial (s) para detectar apuros de reloj. */
  initialTime?: number
  whiteRating?: number
  blackRating?: number
  result?: string
}

/** Regla que decidió la clase de una jugada. */
export type ReasonRule =
  /** Está en el libro, o es la extensión de la teoría. */
  | 'book'
  | 'theory'
  /** Solo había una jugada legal. */
  | 'forced'
  /** La primera del motor, o da mate. */
  | 'top'
  /** La pérdida de puntos y las fronteras de `TUNING`. */
  | 'loss'
  /** Pierde un mate propio, lo alarga, permite uno ajeno, o lo permite cuando ya estaba perdido. */
  | 'mateLost'
  | 'mateLonger'
  | 'mateAllowed'
  | 'mateLate'
  /** Por la pérdida era Error grave, pero no cuesta material ni permite mate, o no deja peor. */
  | 'softened'
  /** Oportunidad perdida: el rival acababa de fallar, o ya ibas ganando. */
  | 'gift'
  | 'won'
  | 'sacrifice'
  /** Gran jugada: la segunda era mucho peor. */
  | 'only'
  /** Complicado: una sola respuesta buena. */
  | 'problem'

/** Por qué una jugada tiene su clase y no otra. */
export interface ClassReason {
  rule: ReasonRule
  /** Puntos esperados que pierde (0..1). */
  loss: number
  /** Frontera más cercana: la clase del otro lado y a qué distancia está (positiva: la pérdida la pasa). */
  edge: { cls: MoveClass; by: number }
  /** Dato decisivo: puntos que regaló el rival (`gift`), o los que separan de la segunda mejor (`only`, `problem`). */
  value?: number
  /** La segunda mejor jugada con su línea, desde quien mueve (solo Gran jugada). */
  second?: EngineLine
}

const round3 = (x: number) => Math.round(x * 1000) / 1000

/** La frontera de `classByLoss` más cercana a una pérdida. */
export function nearestEdge(loss: number): ClassReason['edge'] {
  const steps: [number, MoveClass, MoveClass][] = [
    [TUNING.best, 'best', 'excellent'],
    [TUNING.excellent, 'excellent', 'good'],
    [TUNING.good, 'good', 'inaccuracy'],
    [TUNING.inaccuracy, 'inaccuracy', 'mistake'],
    [TUNING.mistake, 'mistake', 'blunder'],
  ]
  const [at, below, above] = steps.reduce((a, b) => (Math.abs(b[0] - loss) < Math.abs(a[0] - loss) ? b : a))
  return { cls: loss <= at ? above : below, by: round3(loss - at) }
}

export interface MoveReview {
  ply: number
  san: string
  uci: string
  color: 'w' | 'b'
  fenBefore: string
  cls: MoveClass
  /** Por qué esa clase (desde la v10). */
  reason?: ClassReason
  /** Probabilidad del que mueve con la mejor jugada y tras la jugada hecha. */
  wpBefore: number
  wpAfter: number
  /** Probabilidad de las blancas tras la jugada (para el gráfico). */
  wpWhite: number
  /** Evaluación tras la jugada, desde las blancas. */
  evalAfter: Score
  accuracy: number
  bestUci: string | null
  bestPv: string[]
  /** Mejor respuesta del rival tras la jugada hecha. */
  replyPv: string[]
  /** Diferencia de probabilidad entre la mejor y la segunda mejor jugada (jugada única si es grande). */
  gap?: number
  /** Pieza que la jugada entrega (sacrificio con intercambio legal), si la hay: base de «Brillante». */
  sacrifice?: Sacrifice
  phase: Phase
  /** Segundos que le quedaban al jugador al hacer la jugada. */
  clock?: number
  timeTrouble?: boolean
  /** Motivos de lo que se permitió (error) y de lo que se dejó escapar. */
  allowed: string[]
  missed: string[]
}

export interface PlayerSummary {
  accuracy: number
  /** Nivel aproximado al que se jugó. Falta si hubo menos de `MIN_LEVEL_MOVES` jugadas que juzgar. */
  performance?: number
  counts: Record<MoveClass, number>
}

export interface GameReview {
  gameId: string
  version: number
  depth: number
  moves: MoveReview[]
  white: PlayerSummary
  black: PlayerSummary
  /** Índices de las 3–5 jugadas que decidieron la partida (`lib/keyMoments.ts`). */
  keyMoments: number[]
  analyzedAt: number
  /** Profundidad (la menor alcanzada) con la que se repasaron las candidatas a «Gran jugada»/«Brillante». */
  deepDepth?: number
  /** Cuántas jugadas se repasaron a `deepDepth`. */
  deepPlies?: number
}

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

function sideScore(e: PositionEval | undefined, chess: Chess): Score {
  if (chess.isCheckmate()) return { mate: 0 }
  if (chess.isDraw() || chess.isStalemate()) return { cp: 0 }
  return e?.lines[0] ?? { cp: 0 }
}

const neg = (s: Score): Score => ({
  cp: s.cp !== undefined ? -s.cp : undefined,
  mate: s.mate !== undefined ? -s.mate : undefined,
})

/** Línea del motor con números de jugada: «12… Cc6 13. h5 gxh5». */
export function numberedLine(fen: string, pv: string[], n = 4): string {
  try {
    const [, turn, , , , full] = fen.split(' ')
    const start = Number(full) || 1
    const black = turn === 'b'
    return uciLineToSan(fen, pv.slice(0, n))
      .map((san, i) => {
        const idx = i + (black ? 1 : 0)
        const num = idx % 2 === 0 ? `${start + idx / 2}. ` : i === 0 ? `${start}… ` : ''
        return num + localSan(san)
      })
      .join(' ')
  } catch {
    return ''
  }
}

/** Evaluación (desde las blancas) contada desde el bando del usuario: cuánto y a favor de quién. */
export function evalFor(s: Score, userColor: 'white' | 'black'): { text: string; side: 'you' | 'rival' | 'even' } {
  const sign = userColor === 'white' ? 1 : -1
  if (s.mate !== undefined) {
    if (s.mate === 0) return { text: t('Jaque mate'), side: 'even' }
    const mine = s.mate * sign > 0
    const n = Math.abs(s.mate)
    return { text: mine ? t('Mate en {n} a tu favor', { n }) : t('Mate en {n} del rival', { n }), side: mine ? 'you' : 'rival' }
  }
  const v = ((s.cp ?? 0) * sign) / 100
  if (Math.abs(v) < 0.3) return { text: t('Igualado'), side: 'even' }
  return { text: `${v > 0 ? t('Tú') : t('Rival')} +${decimal(Math.abs(v))}`, side: v > 0 ? 'you' : 'rival' }
}

/** Situación en palabras según los centipeones de quien mueve. */
function situation(cp: number): string {
  if (cp >= 500) return t('posición ganada')
  if (cp >= 150) return t('clara ventaja')
  if (cp >= 60) return t('ligera ventaja')
  if (cp > -60) return t('igualdad')
  if (cp > -150) return t('ligera desventaja')
  if (cp > -500) return t('clara desventaja')
  return t('posición perdida')
}

/** Cómo cambia la posición con la jugada, en palabras. Evaluaciones desde las blancas; `before` puede no conocerse. */
function change(m: MoveReview, before: Score | undefined, mine: boolean, even: boolean): string {
  const sign = m.color === 'w' ? 1 : -1
  const cp = (s: Score) => (s.mate !== undefined ? 10000 * Math.sign(s.mate) : (s.cp ?? 0)) * sign
  const b = cp(m.evalAfter)
  const to = situation(b)
  if (!before) return mine ? t('Te quedas en {to}.', { to }) : t('El rival se queda en {to}.', { to })
  const a = cp(before)
  const from = situation(a)
  if (from !== to) {
    if (even) return mine ? t('No pierdes material, pero pasas de {from} a {to}.', { from, to }) : t('El rival no pierde material, pero pasa de {from} a {to}.', { from, to })
    return mine ? t('Pasas de {from} a {to}.', { from, to }) : t('El rival pasa de {from} a {to}.', { from, to })
  }
  const n = (x: number) => decimal(Math.abs(x) / 100)
  if (Math.abs(a) < 60 || Math.abs(a) >= 10000 || Math.abs(b) >= 10000 || a <= b || Math.sign(a) !== Math.sign(b)) return mine ? t('Sigues en {to}, pero algo peor.', { to }) : t('El rival sigue en {to}, pero algo peor.', { to })
  if (a > 0) return mine ? t('Tu ventaja baja de {a} a {b}.', { a: n(a), b: n(b) }) : t('La ventaja del rival baja de {a} a {b}.', { a: n(a), b: n(b) })
  return mine ? t('Tu desventaja crece de {a} a {b}.', { a: n(a), b: n(b) }) : t('La desventaja del rival crece de {a} a {b}.', { a: n(a), b: n(b) })
}

/** Lo que aporta la jugada anterior de la partida: la evaluación de partida y dónde se acaba de capturar. */
export type PrevMove = Pick<MoveReview, 'san' | 'uci' | 'evalAfter'> & Partial<Pick<MoveReview, 'cls'>>

/** Ideas de la respuesta que explican por qué una jugada es mala (desarrollar o enrocar no lo explican). */
export const THREATS: Idea['kind'][] = ['threatMate', 'fork', 'discover', 'attack', 'checks']
/** Ideas de plan, no de táctica: si la jugada hecha también tiene una igual, no explican la diferencia. */
const PLANS: Idea['kind'][] = ['castle', 'passed', 'trade', 'develop', 'file', 'break', 'luft', 'center', 'king', 'seventh', 'pin',
  'escape', 'blockade', 'outpost', 'swap', 'damage', 'capture', 'double', 'behind', 'ready', 'deny', 'opposition', 'shelter', 'open', 'press', 'connect', 'active', 'guard', 'space', 'check', 'offer']

const lastTakeOf = (prev?: Pick<PrevMove, 'san' | 'uci'>) => (prev?.san.includes('x') ? (prev.uci.slice(2, 4) as Square) : undefined)

/** Ideas que ya lo dicen todo: no hace falta añadir otra. */
const SETTLED: Idea['kind'][] = ['mate', 'win', 'promote', 'threatMate', 'fork', 'checks']
/** Ideas de la respuesta del rival que merece la pena contar aunque no se sepa si son la causa. */
const NEXT: Idea['kind'][] = [...THREATS, 'pin', 'castle', 'passed', 'file', 'break', 'center', 'king', 'seventh', 'pawn', 'blockade', 'outpost', 'damage', 'double', 'behind', 'deny', 'opposition', 'press', 'active']

/** «Mejor era 12. Cd5: ataca la dama de c7.» (con la línea si hace falta para verlo). `clear`: dice para qué servía. */
function betterMove(m: MoveReview, mine: boolean, prev?: PrevMove): { text: string; clear: boolean } {
  if (!m.bestPv.length || m.bestUci === m.uci) return { text: '', clear: false }
  if (m.missed.includes('mate')) {
    const line = numberedLine(m.fenBefore, m.bestPv, 5)
    return { text: mine ? t('Tenías mate: {line}.', { line }) : t('El rival tenía mate: {line}.', { line }), clear: true }
  }
  const lastTake = lastTakeOf(prev)
  let idea = moveIdea(m.fenBefore, m.bestPv, lastTake)
  // Si la jugada hecha ya conseguía lo mismo (p. ej. también salvaba la dama), eso no explica por qué la otra es mejor.
  const own = moveIdea(m.fenBefore, [m.uci, ...m.replyPv], lastTake)
  // En jaque, todas las jugadas salen de él.
  if (idea?.kind === 'escape' || (idea && own && (own.text === idea.text || (own.kind === idea.kind && PLANS.includes(idea.kind))))) idea = null
  if (!idea || PLANS.includes(idea.kind)) idea = preventIdea(m.fenBefore, m.bestPv[0], m.uci, m.replyPv[0]) ?? idea
  if (!idea) {
    // Sin una idea propia, a veces lo que la explica es la jugada que prepara.
    const mineToo = planAfter(m.fenBefore, m.uci, m.replyPv).map((s) => s.idea.text)
    const [step] = planAfter(m.fenBefore, m.bestPv[0], m.bestPv.slice(1), own ? [...mineToo, own.text] : mineToo)
    // Si ya se podía jugar antes, la mejor no la prepara.
    const already = step && moveIdea(m.fenBefore, [step.uci])?.text === step.idea.text
    if (step && !step.after && !already) return { text: t('Mejor era {best}, para jugar luego {move}: {idea}.', { best: numberedLine(m.fenBefore, m.bestPv, 1), move: step.move, idea: step.idea.text }), clear: true }
  }
  const line = numberedLine(m.fenBefore, m.bestPv, idea ? idea.plies : 3)
  if (!line) return { text: '', clear: false }
  return { text: idea ? t('Mejor era {line}: {idea}.', { line, idea: idea.text }) : t('Mejor era {line}.', { line }), clear: !!idea }
}

/** Para qué sirve la jugada hecha, como frase: «Desarrolla el caballo.»; vacío si no hay una idea concreta. */
export function ownIdea(m: Pick<MoveReview, 'fenBefore' | 'uci' | 'replyPv'>, prev?: Pick<PrevMove, 'san' | 'uci'>): string {
  let idea = moveIdea(m.fenBefore, [m.uci, ...m.replyPv], lastTakeOf(prev))
  // Lo que se gana muchas jugadas después no es mérito de esta: se dice lo que hace ella.
  if (idea && idea.plies > 3 && idea.kind !== 'mate' && idea.kind !== 'checks') idea = moveIdea(m.fenBefore, [m.uci, ...m.replyPv.slice(0, 1)], lastTakeOf(prev))
  if (!idea) return ''
  const extra = SETTLED.includes(idea.kind) ? null : extraFact(m.fenBefore, [m.uci, ...m.replyPv], idea)
  const both = { a: idea.text, b: extra?.text ?? '' }
  const text = !extra ? idea.text : idea.kind === 'castle' ? t('{a}; además, {b}', both) : t('{a} y {b}', both)
  return `${text[0].toUpperCase()}${text.slice(1)}.`
}

/** Lo que hace el rival tras la jugada y qué consigue, si se ve; '' si solo reacciona. No se dice que sea la causa. */
function rivalNext(m: MoveReview, afterFen: string, mine: boolean): string {
  const reply = m.replyPv[0]
  // Lo que el rival también habría jugado contra la mejor no dice nada de esta jugada.
  const anyway = m.bestPv.filter((_, i) => i % 2 === 1)
  if (!reply || anyway.includes(reply) || m.missed.includes('mate')) return ''
  const took = m.san.includes('x') ? (m.uci.slice(2, 4) as Square) : undefined
  const idea = moveIdea(afterFen, m.replyPv, took)
  const move = numberedLine(afterFen, [reply], 1)
  if (idea && NEXT.includes(idea.kind)) return mine ? t('El rival sigue con {move}: {idea}.', { move, idea: idea.text }) : t('Puedes seguir con {move}: {idea}.', { move, idea: idea.text })
  const [step] = planAfter(afterFen, reply, m.replyPv.slice(1))
  if (!step || step.after || anyway.includes(step.uci)) return ''
  const params = { reply: move, move: step.move, idea: step.idea.text }
  return mine ? t('El rival juega {reply} y luego {move}: {idea}.', params) : t('Puedes jugar {reply} y luego {move}: {idea}.', params)
}

/** Buena por una regla de mate (`mateRule`): lo que pesa es que la partida ya estaba decidida. */
function goodBecause(rule?: ReasonRule): string {
  if (rule === 'mateLate') return t('La partida ya estaba perdida.')
  if (rule === 'mateLonger') return t('Alarga el mate, pero sigue ganando.')
  if (rule === 'mateLost') return t('Deja escapar un mate, pero sigue ganando de calle.')
  return ''
}

/** Centipeones de una evaluación desde las blancas, vistos por quien hizo la jugada. */
const ownCp = (s: Score, color: 'w' | 'b') => (s.mate !== undefined ? 10000 * Math.sign(s.mate) : (s.cp ?? 0)) * (color === 'w' ? 1 : -1)

/** Lo que compensa un sacrificio. */
const PAYOFF: Idea['kind'][] = ['mate', 'win', 'promote', 'retake', ...THREATS]

/** Brillante: qué se entrega, cómo queda la posición y qué pasa si se acepta. */
function explainBrilliant(m: MoveReview, afterFen: string, mine: boolean): string {
  const s = m.sacrifice
  if (!s) return mine ? t('Sacrificio correcto: se entrega material y la posición sigue siendo buena para ti.') : t('Sacrificio correcto: se entrega material y la posición sigue siendo buena para el rival.')
  const params = { piece: THE_PIECE[s.piece], sq: s.square, to: situation(ownCp(m.evalAfter, m.color)) }
  const parts = [mine ? t('Entregas {piece} de {sq} y te quedas en {to}.', params) : t('El rival entrega {piece} de {sq} y se queda en {to}.', params)]
  const takes = m.replyPv[0]?.slice(2, 4) === s.square
  const line = numberedLine(afterFen, m.replyPv, takes ? 3 : 1)
  const accepted = new Chess(afterFen)
  const then = takes && playUci(accepted, m.replyPv[0]) ? moveIdea(accepted.fen(), m.replyPv.slice(1), s.square) : null
  if (then && PAYOFF.includes(then.kind)) parts.push(t('Si se acepta, {line}: {idea}.', { line: numberedLine(accepted.fen(), m.replyPv.slice(1), then.plies), idea: then.text }))
  else if (line && takes) parts.push(t('Si se acepta: {line}.', { line }))
  else if (line) parts.push(mine ? t('Al rival no le conviene aceptar: lo mejor es {line}.', { line }) : t('No te conviene aceptar: lo mejor es {line}.', { line }))
  return parts.join(' ')
}

/** Gran jugada: qué pasaba con la segunda mejor (lo único que se sabe seguro de las demás). */
function explainGreat(m: MoveReview, mine: boolean, prev?: PrevMove): string {
  const second = m.reason?.second
  const parts = [ownIdea(m, prev)]
  if (!second) parts.push(t('La única buena: cualquier otra empeoraba mucho la posición.'))
  else {
    const move = numberedLine(m.fenBefore, second.pv, 1)
    const cp = second.mate !== undefined ? 10000 * Math.sign(second.mate) : (second.cp ?? 0)
    const lost = materialCost(m.fenBefore, second.pv[0], second.pv.slice(1), m.bestPv, mine) ? lineBalance(m.fenBefore, second.pv) : null
    if (cp <= -10000) parts.push(t('Solo servía esta: hasta la segunda mejor, {move}, permitía mate.', { move }))
    else if (lost?.lost.length && !lost.got.length) parts.push(t('Solo servía esta: hasta la segunda mejor, {move}, perdía {lost}.', { move, lost: piecesText(lost.lost) }))
    else {
      const to = situation(cp)
      if (to === situation(ownCp(m.evalAfter, m.color))) parts.push(t('Era la mejor con diferencia: la segunda, {move}, era bastante peor.', { move }))
      else if (cp > -60) parts.push(t('Era la mejor con diferencia: la segunda, {move}, se quedaba en {to}.', { move, to }))
      else parts.push(t('Solo servía esta: la segunda mejor, {move}, llevaba a {to}.', { move, to }))
    }
  }
  return parts.filter(Boolean).join(' ')
}

/** Por qué es Oportunidad perdida: el rival acababa de fallar, o ya ibas ganando (si había mate, lo dice la mejor jugada). */
function explainMiss(m: MoveReview, mine: boolean, prev?: PrevMove): string {
  // Las revisiones de antes de la v10 no guardan el motivo: solo se culpa a la jugada anterior si de verdad fue un fallo.
  const rule = m.reason?.rule ?? (prev?.cls && ['mistake', 'blunder', 'miss'].includes(prev.cls) ? 'gift' : undefined)
  if (rule === 'gift' && prev) {
    const full = Number(m.fenBefore.split(' ')[5])
    const move = `${m.color === 'w' ? `${full - 1}…` : `${full}.`} ${localSan(prev.san)}`
    return mine ? t('El rival acababa de fallar con {move} y no lo aprovechas.', { move }) : t('Acababas de fallar con {move} y el rival no lo aprovecha.', { move })
  }
  if (rule === 'won') return mine ? t('Ibas ganando y dejas escapar buena parte de la ventaja.') : t('El rival iba ganando y deja escapar buena parte de la ventaja.')
  return ''
}

/** La explicación por partes: lo que se lee de un vistazo y lo que se puede desplegar. */
export interface Explanation {
  /** Qué consigue la jugada o, si es un fallo, qué pasa por jugarla. */
  main: string
  /** El plan que sigue (jugadas buenas); '' si no se ve ninguno. */
  plan: string
  /** Qué era mejor y para qué. */
  better: string
  /** Lo que hace el rival a continuación, si no lo dice ya `main` (fallos). */
  next: string
}

/**
 * Explicación en lenguaje natural de una jugada ya clasificada. No repite la clase ni la jugada (ya van en
 * la cabecera de la ficha). `mine` indica si la jugada es del usuario o de su rival; `prev`, la jugada anterior.
 * Se calcula al mostrarla (no al analizar): así vale para revisiones ya guardadas y no frena el análisis.
 * En las buenas dice qué consiguen y el plan que sigue en la línea del motor. En los fallos dice, por este orden: el mate o el
 * material que cuesta y cómo se pierde; si solo era un cambio igualado, lo aclara; la amenaza que deja; lo que estropea en la
 * posición (`positionalCause`); con qué sigue el rival; y qué era mejor y para qué. Si no hay nada comprobable, lo dice.
 */
export function explainParts(m: MoveReview, opening?: string, mine = true, prev?: PrevMove): Explanation {
  const after = new Chess(m.fenBefore)
  playUci(after, m.uci)
  const afterFen = after.fen()
  // En las demás clases buenas la jugada hecha vale tanto como la primera del motor.
  const compare = m.cls === 'excellent' || m.cls === 'good' || ERROR_CLASSES.includes(m.cls)
  const better = compare ? betterMove(m, mine, prev) : { text: '', clear: false }
  const good = (main: string[], fallback = ''): Explanation => {
    const idea = moveIdea(m.fenBefore, [m.uci, ...m.replyPv], lastTakeOf(prev))
    // Si la propia jugada ya cuenta toda la línea (mate, material), el plan la repetiría.
    const plan = after.isGameOver() || (idea && SETTLED.includes(idea.kind) && idea.kind !== 'fork') ? '' : planText(planAfter(m.fenBefore, m.uci, m.replyPv, idea ? [idea.text] : []))
    const text = main.filter(Boolean).join(' ')
    return { main: text || (plan ? '' : fallback), plan, better: better.text, next: '' }
  }
  switch (m.cls) {
    case 'book':
      return good([ownIdea(m, prev), opening ? t('Sigue la teoría: {opening}.', { opening }) : t('Sigue la teoría de aperturas.')])
    case 'brilliant':
      return good([explainBrilliant(m, afterFen, mine)])
    case 'great':
      return good([explainGreat(m, mine, prev)])
    case 'best':
      return after.isCheckmate() ? good([t('Jaque mate.')]) : good([ownIdea(m, prev)], t('No había nada mejor.'))
    case 'forced':
      return { ...good([t('Era la única jugada legal.')]), plan: '' }
    case 'tricky': {
      const reply = numberedLine(afterFen, m.replyPv, 1)
      const only = !reply
        ? mine
          ? t('Jugada con trampa: le pones un problema al rival, que solo tiene una respuesta buena.')
          : t('Jugada con trampa: el rival te pone un problema y solo tienes una respuesta buena.')
        : mine
          ? t('Al rival solo le vale una respuesta: {reply}.', { reply })
          : t('Solo te vale una respuesta: {reply}.', { reply })
      return good([ownIdea(m, prev), only])
    }
    case 'excellent':
      return good([ownIdea(m, prev)], t('Casi perfecta.'))
    case 'good':
      return good([goodBecause(m.reason?.rule) || ownIdea(m, prev)], t('Razonable.'))
  }
  const parts: string[] = m.cls === 'miss' ? [explainMiss(m, mine, prev)] : []
  const mate = m.evalAfter.mate !== undefined ? m.evalAfter.mate * (m.color === 'w' ? 1 : -1) : 0
  const cost = mate < 0 ? null : materialCost(m.fenBefore, m.uci, m.replyPv, m.bestPv, mine)
  let next = ''
  if (mate < 0) {
    const n = -mate
    const text = mine ? t('El rival tiene mate en {n}', { n }) : t('Tú tienes mate en {n}', { n })
    const line = numberedLine(afterFen, m.replyPv, Math.min(5, n * 2 - 1))
    parts.push(`${text}${line ? `: ${line}` : ''}.`)
  } else if (cost) parts.push(cost.text)
  else {
    const trade = evenTrade(m.fenBefore, m.uci, m.replyPv)
    if (trade) parts.push(t('Cambiar {a} por {b} no pierde material.', { a: PIECE_NAME[trade.gave], b: PIECE_NAME[trade.took] }))
    // Si el rival tenía la misma respuesta tras la mejor jugada, esa amenaza no es lo que la distingue.
    const threat = m.replyPv[0] !== m.bestPv[1] ? moveIdea(afterFen, m.replyPv) : null
    const cause = threat && THREATS.includes(threat.kind) ? null : positionalCause(m.fenBefore, m.uci, m.replyPv, m.bestPv, mine, m.wpBefore - m.wpAfter)
    const net = lineBalance(m.fenBefore, [m.uci, ...m.replyPv])?.net
    if (threat && THREATS.includes(threat.kind)) {
      const move = numberedLine(afterFen, m.replyPv, 1)
      parts.push(mine ? t('El problema es {move}: {idea}.', { move, idea: threat.text }) : t('Ahora tienes {move}: {idea}.', { move, idea: threat.text }))
    } else {
      next = rivalNext(m, afterFen, mine)
      if (cause) parts.push(cause.text)
      else {
        if (m.cls !== 'miss') parts.push(change(m, prev?.evalAfter, mine, !trade && net !== undefined && net >= 0))
        const line = numberedLine(afterFen, m.replyPv, 2)
        if (next) {
          parts.push(next)
          next = ''
        } else if (!better.clear && line) parts.push(t('No veo una causa clara: sigue {line}.', { line }))
      }
    }
  }
  return { main: parts.filter(Boolean).join(' '), plan: '', better: better.text, next }
}

/** La explicación en un solo texto. */
export function explain(m: MoveReview, opening?: string, mine = true, prev?: PrevMove): string {
  const { main, plan, better } = explainParts(m, opening, mine, prev)
  return [main, plan, better].filter(Boolean).join(' ')
}

/**
 * La teoría se alarga más allá del libro (que corta muchas líneas pronto) mientras no se pierda nada: hasta la jugada 6 de
 * cada bando o, si el libro llegó más lejos, dos jugadas más de cada uno.
 */
export const THEORY_EXTENSION_PLIES = 12
export const THEORY_AFTER_BOOK = 4

/**
 * Una jugada con precisión del 100 % es «mejor», no «excelente» (el motor a veces prefiere otra por una
 * diferencia inapreciable). Solo para revisiones guardadas antes de la Fase 7 del plan 2, que no traen motivo: en las de
 * ahora la clase ya está decidida, y cambiarla aquí daba en la ficha otra distinta que en la lista y el tablón.
 */
export function promoteExact(review: GameReview): GameReview {
  const exact = (m: MoveReview) => !m.reason && m.cls === 'excellent' && Math.round(m.accuracy) >= 100
  if (!review.moves.some(exact)) return review
  const white = { ...review.white, counts: { ...review.white.counts } }
  const black = { ...review.black, counts: { ...review.black.counts } }
  const moves = review.moves.map((m) => {
    if (!exact(m)) return m
    const side = m.color === 'w' ? white : black
    side.counts.excellent--
    side.counts.best++
    return { ...m, cls: 'best' as const }
  })
  return { ...review, moves, white, black }
}

const epd = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

/** Todas las posiciones (EPD) de las líneas del libro de aperturas, incluidas las intermedias. */
export function bookPositions(lines: string[][]): Set<string> {
  const set = new Set<string>()
  for (const uci of lines) {
    const chess = new Chess()
    for (const u of uci) {
      if (!playUci(chess, u)) break
      set.add(epd(chess.fen()))
    }
  }
  return set
}

/** Cuántas medias jugadas iniciales están en el libro de aperturas (por posición EPD). */
export function countBookPlies(moves: string[], bookEpds: Set<string>, startFen = START): number {
  const chess = new Chess(startFen)
  let n = 0
  for (const san of moves) {
    try {
      chess.move(san)
    } catch {
      break
    }
    if (!bookEpds.has(epd(chess.fen()))) break
    n++
  }
  return n
}

/** Jugadas propias juzgadas (sin teoría ni forzadas) que hacen falta para estimar un nivel. */
export const MIN_LEVEL_MOVES = 10

/**
 * Nivel aproximado (escala tipo Elo) al que se jugó una partida, por la precisión y, si se sabe, por el rival. Una recta
 * (73 % ≈ 1500 y 45 puntos por cada punto de precisión), ajustada en la Fase 9 del plan 2. Una sola partida dice poco: se
 * desvía unos 500 puntos de media del rating real, así que hay que enseñarlo como aproximado.
 */
export function estimatePerformance(accuracy: number, opponentRating?: number, score?: number): number {
  const byAcc = Math.max(100, Math.min(3000, 1500 + 45 * (accuracy - 73)))
  if (opponentRating === undefined || score === undefined) return Math.round(byAcc / 50) * 50
  const byResult = opponentRating + 400 * (score - 0.5)
  return Math.round((0.65 * byAcc + 0.35 * byResult) / 50) * 50
}

function emptyCounts(): Record<MoveClass, number> {
  return Object.fromEntries(CLASS_ORDER.map((c) => [c, 0])) as Record<MoveClass, number>
}

/** Cuánto pesa cada punto perdido por jugada en la precisión de partida (ajustado con Chess.com en la Fase 9 del plan 2). */
const ACCURACY_SLOPE = 2.16
/** Con menos jugadas, lo perdido se reparte entre estas: un solo fallo en 2 o 3 jugadas no deja la partida en 0. */
const ACCURACY_MIN_MOVES = 6

/**
 * Precisión (0..100) de un grupo de jugadas: 100 menos lo que se perdió de media. Vale para la partida entera y para una
 * fase. La teoría cuenta como 100. Media simple a propósito: pesar por volatilidad y la media armónica (como Lichess) se
 * desviaban 7,7 puntos de Chess.com en el examen; así, 2,7.
 */
export function gameAccuracy(accs: number[]): number {
  if (!accs.length) return 0
  const lost = accs.reduce((a, x) => a + (100 - x), 0) / Math.max(accs.length, ACCURACY_MIN_MOVES)
  return Math.round(Math.max(0, 100 - ACCURACY_SLOPE * lost) * 10) / 10
}

/** Desde esta versión `MoveReview.accuracy` se mide con la curva neutra; antes, con la de las clases, que baja más. */
const NEUTRAL_ACCURACY = 11

/** Precisión de cada jugada en la escala de ahora, también en los análisis antiguos: sale de la curva neutra del gráfico. */
export function moveAccuracies({ version, moves }: Pick<GameReview, 'version' | 'moves'>): number[] {
  if (version >= NEUTRAL_ACCURACY) return moves.map((m) => m.accuracy)
  return moves.map((m, i) => {
    if (m.cls === 'book' || m.san.endsWith('#')) return 100
    const gain = m.wpWhite - (i ? moves[i - 1].wpWhite : 0.5)
    return moveAccuracy(m.color === 'w' ? -gain : gain)
  })
}

/** Quita de los motivos los de ganar material (y deja «posicional» si no queda ninguno). */
function dropMaterial(themes: string[]): void {
  const rest = themes.filter((x) => x !== 'hangingPiece' && x !== 'material')
  themes.splice(0, themes.length, ...(rest.length ? rest : ['positional']))
}

/** Construye la revisión completa de una partida a partir de las evaluaciones. */
export function buildReview(input: ReviewInput, depth = 0, now = Date.now()): GameReview {
  const chess = new Chess(input.startFen ?? START)
  const out: MoveReview[] = []
  let theoryRun = true
  /** Evaluación antes de cada jugada, desde quien mueve (para «Oportunidad perdida»). */
  const scoresBefore: Score[] = []
  for (let i = 0; i < input.moves.length; i++) {
    const fenBefore = chess.fen()
    const before = new Chess(fenBefore)
    const color = chess.turn()
    const rating = (color === 'w' ? input.whiteRating : input.blackRating) ?? DEFAULT_RATING
    const oppRating = (color === 'w' ? input.blackRating : input.whiteRating) ?? DEFAULT_RATING
    const ep = (s: Score) => expectedPoints(s, rating)
    const evBefore = input.evals[i]
    const legalCount = before.moves().length
    let move: Move
    try {
      move = chess.move(input.moves[i])
    } catch {
      break
    }
    const uci = move.from + move.to + (move.promotion ?? '')
    const mated = chess.isCheckmate()
    const evAfter = input.evals[i + 1]
    const sBefore = sideScore(evBefore, before)
    scoresBefore.push(sBefore)
    const sAfterOpp = sideScore(evAfter, chess)
    const lines = evBefore?.lines ?? []
    const idx = lines.findIndex((l) => l.pv[0] === uci)
    // La jugada hecha y la mejor se comparan desde la misma posición y a la misma profundidad.
    const own = idx >= 0 ? lines[idx] : evBefore?.played?.pv[0] === uci ? evBefore.played : undefined
    const sAfter: Score = own ?? neg(sAfterOpp)
    const wpBefore = ep(sBefore)
    let wpAfter = idx === 0 ? wpBefore : ep(sAfter)
    if (mated) wpAfter = 1
    let loss = Math.max(0, wpBefore - wpAfter)
    // Con mate en el tablero la pérdida se mide en jugadas de mate (§7.5, §7.6, §7.12).
    if (!mated && sBefore.mate !== undefined && sBefore.mate < 0) {
      // Se recibe mate: la mejor defensa lo alarga al máximo; acortarlo en 3 o más es una imprecisión.
      const k = sAfter.mate !== undefined && sAfter.mate < 0 ? -sAfter.mate : undefined
      const d = k === undefined ? 0 : -sBefore.mate - k
      loss = d <= 0 ? 0 : d <= 2 ? 0.01 : 0.07
    } else if (!mated && sBefore.mate !== undefined && sBefore.mate > 0 && sAfter.mate !== undefined && sAfter.mate > 0) {
      // Se da mate: conservarlo igual o más corto es lo mejor; alargarlo hasta 6 jugadas, excelente.
      const d = sAfter.mate - (sBefore.mate - 1)
      loss = d <= 0 ? 0 : d <= 6 ? 0.01 : 0.07
    }
    const bestUci = lines[0]?.pv[0] ?? null
    const gap = lines.length > 1 ? ep(lines[0]) - ep(lines[1]) : undefined
    const evalAfterWhite = color === 'w' ? neg(sAfterOpp) : sAfterOpp
    // El gráfico usa la curva sin ajustar por rating (los dos bandos en la misma escala).
    const neutralAfter = mated ? 1 : idx === 0 ? winProb(sBefore) : winProb(sAfter)
    const wpWhite = color === 'w' ? neutralAfter : 1 - neutralAfter

    let cls: MoveClass
    let rule: ReasonRule = 'loss'
    let value: number | undefined
    // El libro (Lichess, ~3 900 líneas) no tiene todos los órdenes de jugadas: si la partida empezó en teoría,
    // las primeras jugadas sólidas que siguen (sin perder nada según el motor) también cuentan como teoría.
    if (i >= input.bookPlies && theoryRun && i < Math.max(THEORY_EXTENSION_PLIES, input.bookPlies + THEORY_AFTER_BOOK) && input.bookPlies >= 2 && loss < 0.02 && !mated) {
      cls = 'book'
      rule = 'theory'
    } else if (i < input.bookPlies) {
      cls = 'book'
      rule = 'book'
    } else if (legalCount === 1) {
      cls = 'forced'
      rule = 'forced'
    } else if (mated || bestUci === null || idx === 0) {
      cls = 'best'
      rule = 'top'
    } else cls = classByLoss(loss)

    const byMate = rule === 'loss' ? mateRule(sBefore, sAfter) : undefined
    if (byMate) {
      cls = byMate
      if (sBefore.mate !== undefined) rule = sAfter.mate === undefined ? 'mateLost' : 'mateLonger'
      else rule = byMate === 'good' ? 'mateLate' : 'mateAllowed'
    }

    if (cls !== 'book') theoryRun = false

    const prev = out[i - 1]
    const recapture = !!prev && prev.san.includes('x') && prev.uci.slice(2, 4) === move.to
    // Error grave solo si además se queda peor y cuesta material o permite mate; si no, Error (ficha 12 de los criterios).
    const allowsMate = sAfter.mate !== undefined && sAfter.mate < 0
    if (cls === 'blunder' && (wpAfter >= TUNING.blunderBelow || (!allowsMate && !costsMaterial(fenBefore, [uci, ...(evAfter?.lines[0]?.pv.slice(0, 6) ?? [])], lines[0]?.pv.slice(0, 8) ?? [])))) {
      cls = 'mistake'
      rule = 'softened'
    }
    const allowed: string[] = []
    const missed: string[] = []
    // Oportunidad perdida: un Error (o Error grave) cuando el rival acaba de regalar algo o ya estaba ganado, sin quedar
    // claramente perdido. Una Imprecisión no lo es: lo que se deja escapar es poco.
    if (cls === 'mistake' || cls === 'blunder') {
      const given = i > 0 ? wpBefore - ep(neg(scoresBefore[i - 1])) : 0
      const gift = isGift(prev?.cls, given)
      const won = (sBefore.mate !== undefined && sBefore.mate > 0) || winProb(sBefore) >= TUNING.missWon
      if ((gift || won) && wpAfter >= TUNING.missAfter) {
        cls = 'miss'
        rule = gift ? 'gift' : sBefore.mate !== undefined ? 'mateLost' : 'won'
        if (gift) value = given
      }
    }
    if (cls === 'mistake' || cls === 'blunder' || cls === 'miss') {
      allowed.push(...lineMotifs(chess.fen(), evAfter?.lines[0]?.pv ?? [], evAfter?.lines[0]).themes)
      // Un cambio igualado no es «pieza colgada» ni «material»: solo cuentan si la jugada cuesta material de verdad.
      if (!materialCost(fenBefore, uci, evAfter?.lines[0]?.pv ?? [], lines[0]?.pv)) dropMaterial(allowed)
      if (lines[0]) missed.push(...lineMotifs(fenBefore, lines[0].pv, lines[0]).themes)
      if (prev?.san.includes('x') && lines[0]?.pv[0]?.slice(2, 4) === prev.uci.slice(2, 4)) dropMaterial(missed)
    }

    // Especiales positivos (§7.2, §7.3). «Ya ganado»: la 2.ª línea da mate o al menos +6 (Brillante; +7 u +8 en
    // los casos de `TUNING`) o +7 (Gran jugada).
    let sacrifice: Sacrifice | null = null
    const second = lines[1]
    const decidedAt = (x: number) => (second ? winProb(second) >= x || (second.mate ?? 0) > 0 : winProb(sBefore) >= x)
    if (!mated && cls !== 'book' && cls !== 'forced' && !move.promotion && loss <= 0.1) {
      sacrifice = findSacrifice(before, move, chess, 2, out[i - 1]?.fenBefore)
      if (sacrifice && VALUE[sacrifice.piece] < 3) sacrifice = null
    }
    /** Entrega la propia pieza que mueve. */
    const active = sacrifice?.square === move.to
    const decided = decidedAt(rating < 2000 && cls === 'best' ? TUNING.brilliantDecidedLow : active ? TUNING.brilliantDecidedActive : TUNING.brilliantDecided)
    if (
      sacrifice &&
      (cls === 'best' || cls === 'excellent' || cls === 'good') &&
      loss <= TUNING.brilliantLoss &&
      wpAfter >= TUNING.brilliantAfter &&
      !decided &&
      !before.isCheck() &&
      !(idx !== 0 && isGiveaway(sBefore, sAfter, chess, evAfter, sacrifice.square))
    ) {
      cls = 'brilliant'
      rule = 'sacrifice'
    } else if (!mated && cls === 'best' && idx === 0 && gap !== undefined && gap >= (rating < 1200 ? TUNING.greatGapLow : TUNING.greatGap) && !decidedAt(TUNING.greatDecided) && wpAfter >= TUNING.greatAfter) {
      const inCheckOk = !before.isCheck() || legalCount >= 3
      // Comer lo que el rival dejó colgado, también un peón, es lo obvio: Mejor.
      const free = !!move.captured && seeGain(before, move.to) >= 1
      if (inCheckOk && !recapture && !free && move.promotion !== 'q') {
        cls = 'great'
        rule = 'only'
        value = gap
      }
    }

    // Complicado (§7.4): Buena o Imprecisión que plantea una amenaza y deja al rival una sola respuesta buena. Con la
    // curva de la v4 (más inclinada) parte de lo que Chess.com llama Imprecisión sale Error: se admite hasta `trickyLoss`.
    if ((cls === 'good' || cls === 'inaccuracy' || (cls === 'mistake' && loss < TUNING.trickyLoss)) && wpAfter >= 0.35 && winProb(sBefore) < 0.97 && !before.isCheck() && legalCount > 2) {
      const reply = evAfter?.lines ?? []
      const oppGap = reply.length > 1 ? expectedPoints(reply[0], oppRating) - expectedPoints(reply[1], oppRating) : 0
      const retreat = enPrise(before, color).some((p) => p.sq === move.from) && !enPrise(chess, color).some((p) => p.sq === move.to)
      // Si la única respuesta buena es comer la pieza que se acaba de mover (o recapturar), no hay trampa: es lo obvio.
      const replyUci = reply[0]?.pv[0]
      const obviousTake = !!replyUci && replyUci.slice(2, 4) === move.to && !!chess.get(move.to as Square)
      if (oppGap >= 0.1 && !move.promotion && !recapture && !retreat && !obviousTake && !obviousRetreat(chess, replyUci)) {
        const threats = threatsOf(before, move, chess)
        if (threats.size && bestUci) {
          const alt = new Chess(fenBefore)
          const bm = playUci(alt, bestUci)
          const bestThreats = bm ? threatsOf(new Chess(fenBefore), bm, alt) : new Set<Threat>()
          if (![...threats].some((x) => bestThreats.has(x))) {
            cls = 'tricky'
            rule = 'problem'
            value = oppGap
          }
        }
      }
    }

    // Reloj del jugador antes de mover: lo que le quedaba tras su jugada anterior.
    const clock = input.clocks?.length && input.initialTime !== undefined ? (i >= 2 ? input.clocks[i - 2] : input.initialTime) : undefined
    const limit = input.initialTime ? Math.max(10, Math.min(60, input.initialTime * 0.1)) : 30
    const mr: MoveReview = {
      ply: i,
      san: move.san,
      uci,
      color,
      fenBefore,
      cls,
      reason: {
        rule,
        loss: round3(loss),
        edge: nearestEdge(loss),
        ...(value !== undefined ? { value: round3(value) } : {}),
        ...(rule === 'only' && second ? { second: { ...second, pv: second.pv.slice(0, 7) } } : {}),
      },
      wpBefore,
      wpAfter,
      wpWhite,
      evalAfter: evalAfterWhite,
      // Con la curva neutra: la de la clasificación (más inclinada) se desvía más de Chess.com.
      accuracy: cls === 'book' || mated || idx === 0 ? 100 : moveAccuracy(winProb(sBefore) - winProb(sAfter)),
      bestUci,
      bestPv: lines[0]?.pv.slice(0, 8) ?? [],
      replyPv: evAfter?.lines[0]?.pv.slice(0, 6) ?? [],
      gap,
      ...(sacrifice ? { sacrifice } : {}),
      phase: phaseOf(fenBefore, i),
      clock,
      timeTrouble: clock !== undefined ? clock < limit : undefined,
      allowed,
      missed,
    }
    out.push(mr)
  }

  // Las jugadas forzadas (una sola legal) no cuentan para la precisión (darían un 100 regalado).
  const summary = (c: 'w' | 'b'): PlayerSummary => {
    const own = out.filter((m) => m.color === c)
    const counts = emptyCounts()
    for (const m of own) counts[m.cls]++
    const judged = own.filter((m) => m.cls !== 'forced')
    const accuracy = gameAccuracy((judged.length ? judged : own).map((m) => m.accuracy))
    // Con casi todo teoría o forzadas, o si se abandonó pronto, no hay de dónde sacar un nivel.
    const enough = judged.filter((m) => m.cls !== 'book').length >= MIN_LEVEL_MOVES
    const opp = c === 'w' ? input.blackRating : input.whiteRating
    const score =
      input.result === '1-0' ? (c === 'w' ? 1 : 0) : input.result === '0-1' ? (c === 'w' ? 0 : 1) : input.result === '1/2-1/2' ? 0.5 : undefined
    return { accuracy, ...(enough ? { performance: estimatePerformance(accuracy, opp, score) } : {}), counts }
  }
  return {
    gameId: input.gameId,
    version: REVIEW_VERSION,
    depth,
    moves: out,
    white: summary('w'),
    black: summary('b'),
    keyMoments: keyMoments(out),
    analyzedAt: now,
  }
}

/** Una alternativa del alumno en un puzzle propio vale si pierde poco frente a la mejor. */
export function acceptableAlternative(best: Score, alt: Score): boolean {
  return winProb(best) - winProb(alt) <= 0.03
}
