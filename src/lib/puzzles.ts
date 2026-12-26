import { Chess } from './chessjs.ts'
import { playUci, type Color } from './chess.ts'
import { localSan } from './openings.ts'
import { getLang, locale, t } from '../i18n/index.ts'

/** Tupla tal como está en public/data/puzzles/rXXXX.json */
export type PuzzleTuple = [id: string, fen: string, moves: string, rating: number, themes: string]

export interface Puzzle {
  id: string
  /** Posición ANTES de la jugada del rival (moves[0]). */
  fen: string
  moves: string[]
  rating: number
  themes: string[]
}

export interface PuzzleBand {
  min: number
  max: number
  file: string
  count: number
}

export interface PuzzleIndex {
  bands: PuzzleBand[]
  themes: Record<string, number>
}

export function parsePuzzle([id, fen, moves, rating, themes]: PuzzleTuple): Puzzle {
  return { id, fen, moves: moves.split(' '), rating, themes: themes.split(' ') }
}

/** Franja cuyo rango contiene `rating` (se ajusta a la primera/última si se sale). */
export function bandFor(rating: number, bands: PuzzleBand[]): PuzzleBand {
  const sorted = [...bands].sort((a, b) => a.min - b.min)
  return (
    sorted.find((b) => rating >= b.min && rating <= b.max) ??
    (rating < sorted[0].min ? sorted[0] : sorted[sorted.length - 1])
  )
}

export interface SelectOptions {
  rating: number
  theme?: string
  exclude?: Set<string>
  /** Ventana de rating alrededor del objetivo. */
  window?: number
  random?: () => number
}

/**
 * Elige un puzzle no visto del tema pedido cerca del rating objetivo.
 * Si no hay ninguno en la ventana, devuelve el más cercano disponible.
 */
export function selectPuzzle(list: Puzzle[], opts: SelectOptions): Puzzle | undefined {
  const { rating, theme, exclude, window = 100, random = Math.random } = opts
  const pool = list.filter((p) => (!theme || p.themes.includes(theme)) && !exclude?.has(p.id))
  if (!pool.length) return undefined
  const near = pool.filter((p) => Math.abs(p.rating - rating) <= window)
  if (near.length) return near[Math.floor(random() * near.length)]
  return pool.reduce((best, p) =>
    Math.abs(p.rating - rating) < Math.abs(best.rating - rating) ? p : best,
  )
}

export interface PuzzleStart {
  /** Posición tras la jugada del rival: aquí empieza a jugar el usuario. */
  fen: string
  lastMove: string
  userColor: Color
}

export function puzzleStart(p: Puzzle): PuzzleStart {
  const chess = new Chess(p.fen)
  const m = playUci(chess, p.moves[0])
  if (!m) throw new Error(`Puzzle ${p.id}: primera jugada ilegal`)
  return { fen: chess.fen(), lastMove: p.moves[0], userColor: chess.turn() === 'w' ? 'white' : 'black' }
}

/**
 * Solución escrita en notación española con números de jugada, desde la posición en la que
 * empieza el usuario (sin la jugada previa del rival). Ej.: «27. c7 Te8 28. Dxb7».
 */
export function solutionText(p: Puzzle, fromPly = 1): string {
  const c = new Chess(p.fen)
  const out: string[] = []
  p.moves.forEach((m, i) => {
    const moveNo = c.moveNumber()
    const white = c.turn() === 'w'
    const mv = playUci(c, m)
    if (!mv || i < fromPly) return
    const san = localSan(mv.san)
    if (white) out.push(`${moveNo}. ${san}`)
    else out.push(out.length ? san : `${moveNo}… ${san}`)
  })
  return out.join(' ')
}

export type MoveVerdict = 'correct' | 'solved' | 'wrong'

/**
 * Comprueba la jugada del usuario en el índice `ply` de la solución (impar = usuario).
 * Como en Lichess, cualquier jugada que dé mate se acepta como solución.
 */
export function checkPuzzleMove(p: Puzzle, ply: number, uci: string, fenBefore: string): MoveVerdict {
  const isLast = ply >= p.moves.length - 1
  if (uci === p.moves[ply]) return isLast ? 'solved' : 'correct'
  const chess = new Chess(fenBefore)
  if (playUci(chess, uci) && chess.isCheckmate()) return 'solved'
  return 'wrong'
}

/** Nombres en español de los temas más comunes de Lichess. */
export const THEME_NAMES: Record<string, string> = {
  mateIn1: 'Mate en 1',
  mateIn2: 'Mate en 2',
  mateIn3: 'Mate en 3',
  mate: 'Mate',
  fork: 'Ataque doble',
  pin: 'Clavada',
  skewer: 'Enfilada',
  hangingPiece: 'Pieza colgada',
  discoveredAttack: 'Ataque a la descubierta',
  doubleCheck: 'Jaque doble',
  backRankMate: 'Mate del pasillo',
  sacrifice: 'Sacrificio',
  deflection: 'Desviación',
  attraction: 'Atracción',
  trappedPiece: 'Pieza atrapada',
  promotion: 'Coronación',
  advancedPawn: 'Peón avanzado',
  endgame: 'Final',
  middlegame: 'Medio juego',
  opening: 'Apertura',
  defensiveMove: 'Jugada defensiva',
  quietMove: 'Jugada tranquila',
  zugzwang: 'Zugzwang',
  kingsideAttack: 'Ataque al rey',
  rookEndgame: 'Final de torres',
  pawnEndgame: 'Final de peones',
  intermezzo: 'Jugada intermedia',
  clearance: 'Despeje',
  interference: 'Interferencia',
  xRayAttack: 'Rayos X',
  capturingDefender: 'Eliminar al defensor',
  exposedKing: 'Rey expuesto',
  smotheredMate: 'Mate de la coz',
  mateIn4: 'Mate en 4',
  mateIn5: 'Mate en 5 o más',
  discoveredCheck: 'Jaque a la descubierta',
  queensideAttack: 'Ataque en el flanco de dama',
  queenEndgame: 'Final de damas',
  bishopEndgame: 'Final de alfiles',
  knightEndgame: 'Final de caballos',
  queenRookEndgame: 'Final de dama y torre',
  attackingF2F7: 'Ataque a f2/f7',
  collinearMove: 'Jugada en la misma línea',
  enPassant: 'Captura al paso',
  castling: 'Enroque',
  underPromotion: 'Coronación menor',
  operaMate: 'Mate de la Ópera',
  pillsburysMate: 'Mate de Pillsbury',
  epauletteMate: 'Mate de las charreteras',
  cornerMate: 'Mate en la esquina',
  swallowstailMate: 'Mate de la cola de golondrina',
  hookMate: 'Mate del gancho',
  killBoxMate: 'Mate de la caja',
  arabianMate: 'Mate árabe',
  morphysMate: 'Mate de Morphy',
  triangleMate: 'Mate del triángulo',
  blindSwineMate: 'Mate de los cerdos ciegos',
  anastasiaMate: 'Mate de Anastasia',
  dovetailMate: 'Mate de la paloma',
  vukovicMate: 'Mate de Vuković',
  balestraMate: 'Mate de la ballesta',
  bodenMate: 'Mate de Boden',
  doubleBishopMate: 'Mate de los dos alfiles',
  // Etiquetas internas (META_THEMES): no salen en el selector, pero sí en botones de «Practicar» (B-02).
  advantage: 'Ganar ventaja',
  crushing: 'Ventaja decisiva',
  equality: 'Salvar la posición',
  short: 'Puzzles cortos',
  long: 'Puzzles largos',
  veryLong: 'Puzzles muy largos',
  oneMove: 'Una sola jugada',
  master: 'Partidas de maestros',
  masterVsMaster: 'Entre maestros',
  superGM: 'Grandes maestros',
}

/** Nombres en inglés de los temas (los de Lichess). Mismas claves que THEME_NAMES (lo comprueba un test). */
export const THEME_NAMES_EN: Record<string, string> = {
  mateIn1: 'Mate in 1', mateIn2: 'Mate in 2', mateIn3: 'Mate in 3', mate: 'Checkmate', fork: 'Fork', pin: 'Pin',
  skewer: 'Skewer', hangingPiece: 'Hanging piece', discoveredAttack: 'Discovered attack', doubleCheck: 'Double check',
  backRankMate: 'Back rank mate', sacrifice: 'Sacrifice', deflection: 'Deflection', attraction: 'Attraction',
  trappedPiece: 'Trapped piece', promotion: 'Promotion', advancedPawn: 'Advanced pawn', endgame: 'Endgame',
  middlegame: 'Middlegame', opening: 'Opening', defensiveMove: 'Defensive move', quietMove: 'Quiet move',
  zugzwang: 'Zugzwang', kingsideAttack: 'Kingside attack', rookEndgame: 'Rook endgame', pawnEndgame: 'Pawn endgame',
  intermezzo: 'Intermezzo', clearance: 'Clearance', interference: 'Interference', xRayAttack: 'X-ray attack',
  capturingDefender: 'Capture the defender', exposedKing: 'Exposed king', smotheredMate: 'Smothered mate',
  mateIn4: 'Mate in 4', mateIn5: 'Mate in 5 or more', discoveredCheck: 'Discovered check',
  queensideAttack: 'Queenside attack', queenEndgame: 'Queen endgame', bishopEndgame: 'Bishop endgame',
  knightEndgame: 'Knight endgame', queenRookEndgame: 'Queen and rook endgame', attackingF2F7: 'Attacking f2 or f7',
  collinearMove: 'Collinear move', enPassant: 'En passant', castling: 'Castling', underPromotion: 'Underpromotion',
  operaMate: 'Opera mate', pillsburysMate: "Pillsbury's mate", epauletteMate: 'Epaulette mate', cornerMate: 'Corner mate',
  swallowstailMate: "Swallow's tail mate", hookMate: 'Hook mate', killBoxMate: 'Kill box mate', arabianMate: 'Arabian mate',
  morphysMate: "Morphy's mate", triangleMate: 'Triangle mate', blindSwineMate: 'Blind swine mate',
  anastasiaMate: "Anastasia's mate", dovetailMate: 'Dovetail mate', vukovicMate: 'Vuković mate',
  balestraMate: 'Balestra mate', bodenMate: "Boden's mate", doubleBishopMate: 'Double bishop mate',
  advantage: 'Advantage', crushing: 'Crushing', equality: 'Equality', short: 'Short puzzles', long: 'Long puzzles',
  veryLong: 'Very long puzzles', oneMove: 'One-move puzzles', master: 'Master games', masterVsMaster: 'Master vs master',
  superGM: 'Super GM games',
}

/**
 * Etiquetas de Lichess que no son temas de ajedrez (longitud, resultado u origen del puzzle):
 * no se ofrecen como tema ni se enseñan al usuario.
 */
export const META_THEMES = new Set([
  'short',
  'long',
  'veryLong',
  'oneMove',
  'crushing',
  'advantage',
  'equality',
  'master',
  'masterVsMaster',
  'superGM',
])

/** Nombre del tema en el idioma de la interfaz (el id si no se conoce). */
export const themeName = (id: string) => (getLang() === 'en' ? THEME_NAMES_EN[id] : THEME_NAMES[id]) ?? id

/** Temas que se enseñan al usuario (sin las etiquetas internas), ya traducidos. */
export const visibleThemes = (themes: string[]) => themes.filter((t) => !META_THEMES.has(t)).map(themeName)

/** Grupos de temas para el selector (B-*: lista de ~60 temas sin orden). El orden de los grupos es el de la lista. */
export const THEME_GROUPS: { name: string; test: (t: string) => boolean }[] = [
  { name: t('Mates'), test: (t) => /^mate(In\d)?$/.test(t) },
  {
    name: t('Tácticas'),
    test: (t) =>
      [
        'fork', 'pin', 'skewer', 'hangingPiece', 'discoveredAttack', 'discoveredCheck', 'doubleCheck', 'sacrifice', 'deflection',
        'attraction', 'trappedPiece', 'intermezzo', 'clearance', 'interference', 'xRayAttack', 'capturingDefender', 'attackingF2F7',
      ].includes(t),
  },
  { name: t('Finales'), test: (t) => /Endgame$|^endgame$|^promotion$|^underPromotion$|^advancedPawn$|^zugzwang$/.test(t) },
  { name: t('Ataque y defensa'), test: (t) => ['kingsideAttack', 'queensideAttack', 'exposedKing', 'defensiveMove', 'quietMove'].includes(t) },
  { name: t('Fase de la partida'), test: (t) => ['opening', 'middlegame'].includes(t) },
  // Patrones de mate con nombre propio (Anastasia, Boden…): raros para quien empieza, van al final (JQ-008).
  { name: t('Mates con nombre'), test: (t) => /.Mate$/.test(t) },
]

/** Los temas que más se entrenan al empezar: salen primero en el selector, en este orden (JQ-008). */
export const COMMON_THEMES = [
  'mateIn1', 'mateIn2', 'fork', 'pin', 'hangingPiece', 'skewer', 'discoveredAttack', 'backRankMate', 'sacrifice', 'promotion',
]

/** Selector de temas: «Más comunes» primero y el resto agrupado, sin repetir. Solo temas que existen en `themes`. */
export function themeMenu<T extends [string, number]>(themes: T[]): { name: string; themes: T[] }[] {
  const byId = new Map(themes.map((x) => [x[0], x]))
  const common = COMMON_THEMES.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
  const rest = groupThemes(themes.filter((x) => !COMMON_THEMES.includes(x[0])))
  return common.length ? [{ name: t('Más comunes'), themes: common }, ...rest] : rest
}

/** Reparte los temas (con su número de puzzles) en grupos; lo que no encaja va a «Otros». Dentro, por nombre. */
export function groupThemes<T extends [string, number]>(themes: T[]): { name: string; themes: T[] }[] {
  const out = THEME_GROUPS.map((g) => ({ name: g.name, themes: [] as T[] }))
  const other: T[] = []
  for (const x of themes) {
    const i = THEME_GROUPS.findIndex((g) => g.test(x[0]))
    ;(i >= 0 ? out[i].themes : other).push(x)
  }
  const sorted = [...out, { name: t('Otros'), themes: other }].filter((g) => g.themes.length)
  for (const g of sorted) g.themes.sort((a, b) => themeName(a[0]).localeCompare(themeName(b[0]), locale()))
  return sorted
}
