import type { Color } from './chess.ts'
import { isGoal, type Goal } from './openingPick.ts'
import { readClock } from './pace.ts'
import type { RunMode } from './rush.ts'

/**
 * Pantallas de la app y su dirección. La app no usa rutas por ruta (`/lecciones`): cada pantalla va en la
 * query (`/?v=lessons&id=N1-TAC-03`), así la página es siempre `/` (Cloudflare, Capacitor y las URL de
 * vuelta de Supabase/Lichess no cambian) y el historial del navegador y el botón atrás funcionan.
 */
export type ReviewTab = 'games' | 'report' | 'tree' | 'scout'

export type View =
  | { name: 'home' }
  | { name: 'puzzles'; theme?: string; review?: boolean; /** Diversión F5: puzzles del bloque (tarea del plan). */ count?: number }
  /** `line`: practicar esa línea (`lineId`) sin pasar por el repertorio; `back`, de dónde se viene. */
  /** `guide`: la guía de una apertura; `part`, lo que se está estudiando de ella (`lib/guide.ts`). */
  /** `find`: encontrar tu apertura, con preguntas o por lo que quieres hacer (`lib/openingPick.ts`). */
  /** `rep`: la ficha de un repertorio del curso; también con `part`. */
  | { name: 'openings'; line?: string; guide?: string; rep?: string; part?: string; find?: 'preguntas' | Goal; back?: View }
  | { name: 'lessons'; lessonId?: string; tab?: 'practices' | 'masters'; practice?: string; master?: string; boss?: string; list?: boolean }
  /** `lessonId`: solo los ejercicios de esa lección (una lección «agrietada» del mapa). */
  | { name: 'lessonReview'; lessonId?: string }
  | { name: 'analysis' }
  /** Apuntar una partida jugada en un tablero de verdad. */
  | { name: 'record'; v960?: boolean }
  | { name: 'account' }
  | { name: 'review'; tab?: ReviewTab; gameId?: string; ply?: number; rival?: string; site?: 'lichess' | 'chesscom' }
  | { name: 'mistakes'; gameId?: string; mode?: 'safe' }
  | { name: 'convert'; spot?: string }
  | { name: 'play'; fen: string; color: Color; back: View; /** Qué se juega (una apertura), para el título; no va en la dirección. */ title?: string }
  /** `clock` («5+3») y `v960`: la partida que pide un torneo. */
  | { name: 'match'; clock?: string; v960?: boolean }
  /** Salidas de 960: las 10 primeras jugadas. */
  | { name: 'start960' }
  | { name: 'placement' }
  | { name: 'repertoire' }
  | { name: 'progress' }
  | { name: 'achievements' }
  | { name: 'daily' }
  | { name: 'run'; mode?: RunMode }
  | { name: 'privacy' }
  | { name: 'vision' }
  | { name: 'blind' }
  /** Diversión F6: tanda de repaso (lecciones y puzzles) y «defiende tu repertorio». */
  | { name: 'recall' }
  | { name: 'defend' }
  /** Diversión F7: vitrina de desbloqueables. */
  | { name: 'collection' }
  /** Amigos: invitar, tablón y clasificación. */
  | { name: 'friends' }
  | { name: 'tournament' }
  /** Tutorial completo, por capítulos. */
  | { name: 'guide' }
  /** Perfil de un amigo (o el tuyo): cifras y brillantes. */
  | { name: 'friend'; id: string; /** Una de sus partidas (`friend_games.key`) y la jugada. */ game?: string; ply?: number }
  /** Muestra interna del kit de juego (sin enlace en la navegación). */
  | { name: 'kit' }

const SIMPLE = ['home', 'start960', 'analysis', 'account', 'placement', 'repertoire', 'progress', 'achievements', 'daily', 'privacy', 'vision', 'blind', 'kit', 'recall', 'defend', 'collection', 'friends', 'tournament', 'guide'] as const
const TABS: ReviewTab[] = ['games', 'report', 'tree', 'scout']
const RUN_MODES: RunMode[] = ['rush3', 'rush5', 'survival', 'streak']

/** Query de una pantalla (sin `?`; vacía para Inicio). */
export function viewToSearch(v: View): string {
  const p = new URLSearchParams()
  if (v.name === 'home') return ''
  p.set('v', v.name)
  switch (v.name) {
    case 'puzzles':
      if (v.theme) p.set('tema', v.theme)
      if (v.review) p.set('repaso', '1')
      if (v.count) p.set('n', String(v.count))
      break
    case 'lessons':
      if (v.lessonId) p.set('id', v.lessonId)
      if (v.tab) p.set('pestana', v.tab === 'masters' ? 'maestros' : 'practicas')
      if (v.practice) p.set('practica', v.practice)
      if (v.master) p.set('maestro', v.master)
      if (v.boss) p.set('jefe', v.boss)
      if (v.list) p.set('vista', 'lista')
      break
    case 'openings':
      if (v.line) p.set('linea', v.line)
      if (v.guide) p.set('guia', v.guide)
      if (v.rep) p.set('rep', v.rep)
      if ((v.guide || v.rep) && v.part) p.set('parte', v.part)
      if (v.find) p.set('buscar', v.find)
      break
    case 'lessonReview':
      if (v.lessonId) p.set('id', v.lessonId)
      break
    case 'review':
      if (v.gameId) p.set('partida', v.gameId)
      if (v.ply !== undefined) p.set('jugada', String(v.ply))
      if (v.tab && v.tab !== 'games' && !v.gameId) p.set('pestana', v.tab)
      if (v.rival) p.set('rival', v.rival)
      if (v.site) p.set('sitio', v.site)
      break
    case 'mistakes':
      if (v.gameId) p.set('partida', v.gameId)
      if (v.mode) p.set('modo', 'nopierde')
      break
    case 'convert':
      if (v.spot) p.set('id', v.spot)
      break
    case 'play':
      p.set('fen', v.fen)
      p.set('color', v.color)
      break
    case 'friend':
      p.set('id', v.id)
      if (v.game) p.set('partida', v.game)
      if (v.game && v.ply !== undefined) p.set('jugada', String(v.ply))
      break
    case 'match':
      if (v.clock) p.set('ritmo', v.clock)
      if (v.v960) p.set('960', '1')
      break
    case 'record':
      if (v.v960) p.set('960', '1')
      break
    case 'run':
      if (v.mode) p.set('modo', v.mode)
      break
  }
  return p.toString()
}

/** Pantalla a partir de la query; lo desconocido o incompleto lleva a Inicio. */
export function viewFromSearch(search: string): View {
  const p = new URLSearchParams(search)
  const name = p.get('v')
  const opt = (k: string) => p.get(k) || undefined
  if (!name) return { name: 'home' }
  if ((SIMPLE as readonly string[]).includes(name)) return { name } as View
  switch (name) {
    case 'puzzles':
      return { name, theme: opt('tema'), review: p.get('repaso') === '1' || undefined, count: Number(p.get('n')) || undefined }
    case 'lessons':
      return {
        name,
        lessonId: opt('id'),
        ...(p.get('pestana') === 'practicas' && { tab: 'practices' as const }),
        ...(p.get('pestana') === 'maestros' && { tab: 'masters' as const }),
        ...(opt('practica') && { practice: opt('practica') }),
        ...(opt('maestro') && { master: opt('maestro') }),
        ...(opt('jefe') && { boss: opt('jefe') }),
        ...(p.get('vista') === 'lista' && { list: true }),
      }
    case 'openings': {
      const find = opt('buscar')
      return { name, ...(find && (find === 'preguntas' || isGoal(find)) && { find }), ...(opt('linea') && { line: opt('linea') }), ...((opt('guia') || opt('rep')) && { ...(opt('guia') ? { guide: opt('guia') } : { rep: opt('rep') }), ...(opt('parte') && { part: opt('parte') }) }) }
    }
    case 'lessonReview':
      return { name, ...(opt('id') && { lessonId: opt('id') }) }
    case 'review': {
      const ply = Number(p.get('jugada'))
      const tab = p.get('pestana') as ReviewTab | null
      return {
        name,
        gameId: opt('partida'),
        ply: p.has('jugada') && Number.isInteger(ply) && ply >= 0 ? ply : undefined,
        tab: tab && TABS.includes(tab) ? tab : undefined,
        ...(p.get('rival') ? { rival: p.get('rival')! } : {}),
        ...(p.get('sitio') === 'lichess' || p.get('sitio') === 'chesscom' ? { site: p.get('sitio') as 'lichess' | 'chesscom' } : {}),
      }
    }
    case 'match':
      return { name, ...(readClock(opt('ritmo')) && { clock: opt('ritmo') }), ...(p.get('960') === '1' && { v960: true }) }
    case 'record':
      return { name, ...(p.get('960') === '1' && { v960: true }) }
    case 'mistakes':
      return { name, gameId: opt('partida'), ...(p.get('modo') === 'nopierde' && { mode: 'safe' as const }) }
    case 'friend': {
      const ply = Number(p.get('jugada'))
      if (!opt('id')) return { name: 'friends' }
      return { name, id: opt('id')!, ...(opt('partida') && { game: opt('partida'), ...(p.has('jugada') && Number.isInteger(ply) && ply >= 0 && { ply }) }) }
    }
    case 'convert':
      return { name, ...(opt('id') && { spot: opt('id') }) }
    case 'play': {
      const fen = p.get('fen')
      const color = p.get('color')
      // Una FEN mal escrita no se descarta aquí: PlayVsEngine avisa y ofrece volver (y chess.js no entra en el
      // arranque de la app).
      if (!fen || (color !== 'white' && color !== 'black')) return { name: 'home' }
      return { name, fen, color, back: { name: 'review' } }
    }
    case 'run': {
      const mode = p.get('modo') as RunMode | null
      return { name, mode: mode && RUN_MODES.includes(mode) ? mode : undefined }
    }
  }
  return { name: 'home' }
}

/** Lo que se guarda en `history.state`: la pantalla completa y su posición en el historial de la app. */
export interface RouteState {
  view: View
  /** 0 en la primera pantalla de la sesión; sube con cada pantalla nueva. */
  idx: number
}

export const isRouteState = (s: unknown): s is RouteState =>
  !!s && typeof s === 'object' && 'view' in s && 'idx' in s && typeof (s as RouteState).idx === 'number'

/** URL de una pantalla conservando la ruta y el hash actuales. */
export const urlFor = (v: View, loc: { pathname: string; hash: string } = location) => {
  const q = viewToSearch(v)
  return loc.pathname + (q ? `?${q}` : '') + loc.hash
}

/** Sustituye la entrada actual del historial por esta pantalla (sin crear una nueva). */
export function replaceRoute(view: View, idx = isRouteState(history.state) ? history.state.idx : 0) {
  history.replaceState({ view, idx } satisfies RouteState, '', urlFor(view))
}

/** Pestaña a la que pertenece cada vista (para marcarla como actual). */
export function tabOf(v: View['name']): View['name'] {
  if (v === 'daily' || v === 'run' || v === 'vision' || v === 'blind') return 'puzzles'
  if (v === 'review' || v === 'mistakes' || v === 'play' || v === 'convert' || v === 'start960' || v === 'record') return 'match'
  if (v === 'achievements' || v === 'collection') return 'progress'
  if (v === 'friend') return 'friends'
  if (v === 'repertoire') return 'openings'
  if (v === 'lessonReview') return 'lessons'
  if (v === 'recall') return 'home'
  if (v === 'defend') return 'openings'
  if (v === 'privacy' || v === 'kit' || v === 'guide') return 'account'
  return v
}
