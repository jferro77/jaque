import type { GameEvals } from './gameEvals'
import { Dexie, type DBCore, type EntityTable, type Middleware } from 'dexie'
import { DEFAULT_GLICKO, updateGlicko, type Glicko } from './glicko'
import type { Color } from './chess'
import type { GameReview } from './review'
import type { ImportedGame, MistakePuzzle } from './types'
import type { RunRecord } from './rush'
import type { XpEvent } from './xp'
import type { StoredMove, TryJudge } from './variationTree'
import { chesscomOpeningName } from './external'
import { changeTracker } from './syncSpecs'
import type { SquareStat } from './vision'
import type { ReplyRecord } from './deviations'

export type { ImportedGame, MistakePuzzle, RunRecord, XpEvent, ReplyRecord }
import { newSrsCard, Rating, reviewCard, type Grade, type SrsCard } from './srs'
import { allowedDue, bumpDone, CAPPED_KINDS, DEFAULT_REVIEW_CAP, doneToday, localDay, REVIEW_CAP_KEY, REVIEWS_DONE_KEY, type ReviewsDone } from './reviewCap'

/** Progreso local (IndexedDB). Se sincroniza con Supabase mediante `sync.ts` cuando hay cuenta. */

export interface Profile {
  id: 'me'
  puzzle: Glicko
  updatedAt: number
  /** Rating inicial estimado (si se sembró): punto de partida al recalcular el rating con todos los intentos. */
  seed?: Glicko
}

export interface PuzzleAttempt {
  id?: number
  puzzleId: string
  puzzleRating: number
  solved: boolean
  ratingAfter: number
  at: number
  /** Temas del puzzle (M-14: «temas que ya dominas»). No está en los intentos anteriores a la versión 1.0.1. */
  themes?: string[]
}

export interface RepertoireLine {
  /** lineId(color, uci) */
  id: string
  name: string
  eco: string
  color: Color
  uci: string[]
  addedAt: number
  /** Opción de repertorio del curso de la que viene (src/content/repertoires/), si viene de una. */
  repId?: string
}

export interface LessonProgress {
  lessonId: string
  completedAt?: number
  /** Mejores estrellas (1–3) por ejercicios a la primera (Diversión F4); falta en las terminadas antes. */
  stars?: number
  /** Último paso visto. */
  step: number
  updatedAt: number
}

/** Cuenta externa enlazada (Lichess o Chess.com). Se sincroniza; las partidas no (se reimportan). */
export interface LinkedAccount {
  id: 'lichess' | 'chesscom'
  username: string
  /** Rating por ritmo: bullet, blitz, rapid, classical, daily… */
  ratings: Record<string, { rating: number; games: number }>
  updatedAt: number
}

/** Ajustes y estado pequeño (racha, preferencias…) como clave-valor sincronizado. */
export interface Setting {
  key: string
  value: unknown
  updatedAt: number
}

/** Metadatos de sincronización: hash del último estado sincronizado de cada registro, cursor, dueño. */
export interface SyncMeta {
  id: string
  value: string
}

/** Logro desbloqueado (id de `ACHIEVEMENTS`). */
export interface UnlockedAchievement {
  id: string
  at: number
  /** Concedido con otros de golpe por el historial (`unlockNew`): no se anuncia a los amigos. */
  bulk?: true
}

/** Variantes probadas en la revisión de una partida (NEW-020). Solo en el dispositivo (no se sincronizan). */
export interface GameVariations {
  gameId: string
  moves: StoredMove<TryJudge>[]
  updatedAt: number
}

/** Avisa (antes de escribir) de cada cambio en las partidas o sus análisis: invalida lo calculado (gameDigest.ts). */
function gamesWatcher(changed: () => void): Middleware<DBCore> {
  return {
    stack: 'dbcore',
    name: 'jaque-games-version',
    create: (down) => ({
      ...down,
      table(name) {
        const t = down.table(name)
        if (name !== 'games' && name !== 'reviews') return t
        return {
          ...t,
          // Una lectura que empiece después de esto espera a que termine la escritura (IndexedDB las ordena).
          mutate(req) {
            changed()
            return t.mutate(req)
          },
        }
      },
    }),
  }
}

export class JaqueDB extends Dexie {
  private gamesChanges = 0
  /** Sube cada vez que cambia `games` o `reviews` (aquí o en otra pestaña). */
  gamesVersion = () => this.gamesChanges

  profile!: EntityTable<Profile, 'id'>
  puzzleAttempts!: EntityTable<PuzzleAttempt, 'id'>
  cards!: EntityTable<SrsCard, 'id'>
  repertoire!: EntityTable<RepertoireLine, 'id'>
  lessons!: EntityTable<LessonProgress, 'lessonId'>
  links!: EntityTable<LinkedAccount, 'id'>
  games!: EntityTable<ImportedGame, 'id'>
  settings!: EntityTable<Setting, 'key'>
  syncMeta!: EntityTable<SyncMeta, 'id'>
  reviews!: EntityTable<GameReview, 'gameId'>
  mistakes!: EntityTable<MistakePuzzle, 'id'>
  xp!: EntityTable<XpEvent, 'id'>
  runs!: EntityTable<RunRecord, 'id'>
  achievements!: EntityTable<UnlockedAchievement, 'id'>
  variations!: EntityTable<GameVariations, 'gameId'>
  visionStats!: EntityTable<SquareStat, 'square'>
  /** NEW-009: lo que te juega el rival dentro de tu repertorio, por posición (solo en el dispositivo: sale de las partidas). */
  repReplies!: EntityTable<ReplyRecord, 'id'>
  /** Evaluaciones del motor de cada partida analizada (solo en el dispositivo): para reclasificar sin Stockfish. */
  gameEvals!: EntityTable<GameEvals, 'gameId'>

  constructor(name = 'jaque') {
    super(name)
    // Apunta en syncMeta cada cambio de las tablas sincronizadas (sync.ts sube solo esos).
    this.use(changeTracker())
    this.use(gamesWatcher(() => this.gamesChanges++))
    // Cambios confirmados, también los de otras pestañas.
    const mine = [`idb://${name}/games/`, `idb://${name}/reviews/`]
    Dexie.on('storagemutated', (parts) => {
      if (Object.keys(parts).some((k) => mine.some((m) => k.startsWith(m)))) this.gamesChanges++
    })
    this.version(1).stores({
      profile: 'id',
      puzzleAttempts: '++id, puzzleId, at',
      cards: 'id, kind, ref, due',
      repertoire: 'id, color',
      lessons: 'lessonId',
    })
    this.version(2).stores({
      links: 'id',
      games: 'id, source, playedAt',
      settings: 'key',
      syncMeta: 'id',
    })
    this.version(3).stores({
      reviews: 'gameId',
      mistakes: 'id, gameId',
    })
    this.version(4).stores({
      xp: 'id, day, source',
      runs: 'id, mode',
      achievements: 'id',
    })
    // Fase 8: las partidas diarias de Chess.com no tienen reloj útil y sus nombres de apertura traían jugadas.
    this.version(5)
      .stores({})
      .upgrade(async (tx) => {
        const noClock = new Set<string>()
        await tx
          .table('games')
          .toCollection()
          .modify((g: ImportedGame) => {
            if (g.clocks && g.initialTime === undefined) {
              delete g.clocks
              noClock.add(g.id)
            }
            if (g.source === 'chesscom' && g.opening) g.opening = chesscomOpeningName(g.opening)
          })
        await tx
          .table('reviews')
          .toCollection()
          .modify((r: GameReview) => {
            if (!noClock.has(r.gameId)) return
            for (const m of r.moves) {
              delete m.clock
              delete m.timeTrouble
            }
          })
      })
    // NEW-020: variantes «¿Y si…?» de cada partida.
    this.version(6).stores({ variations: 'gameId' })
    // NEW-004: aciertos, fallos y tiempo por casilla de «Visión del tablero» (solo en el dispositivo).
    this.version(7).stores({ visionStats: 'square' })
    // NEW-009: huecos del repertorio (jugadas del rival por posición).
    this.version(8).stores({ repReplies: 'id, color' })
    // Análisis, plan 2 (Fase 3): evaluaciones guardadas.
    this.version(9).stores({ gameEvals: 'gameId' })
  }
}

export const db = new JaqueDB()

export async function getProfile(d: JaqueDB = db): Promise<Profile> {
  return (await d.profile.get('me')) ?? { id: 'me', puzzle: DEFAULT_GLICKO, updatedAt: 0 }
}

/** Registra un intento de puzzle: actualiza el rating y, si se falla, crea/repasa su tarjeta. */
export async function recordPuzzleAttempt(
  puzzle: { id: string; rating: number; themes?: string[] },
  solved: boolean,
  d: JaqueDB = db,
  now = new Date(),
): Promise<Profile> {
  return d.transaction('rw', d.profile, d.puzzleAttempts, d.cards, async () => {
    const prof = await getProfile(d)
    const next: Profile = {
      ...prof,
      id: 'me',
      puzzle: updateGlicko(prof.puzzle, puzzle.rating, solved ? 1 : 0),
      updatedAt: now.getTime(),
    }
    await d.profile.put(next)
    await d.puzzleAttempts.add({
      puzzleId: puzzle.id,
      puzzleRating: puzzle.rating,
      solved,
      ratingAfter: next.puzzle.rating,
      at: now.getTime(),
      ...(puzzle.themes?.length ? { themes: puzzle.themes } : {}),
    })
    if (!solved) {
      const id = `puzzle:${puzzle.id}`
      const card = (await d.cards.get(id)) ?? newSrsCard('puzzle', id, puzzle.id, now)
      await d.cards.put(reviewCard(card, Rating.Again, now))
    }
    return next
  })
}

/** Ids de puzzles ya intentados (para no repetirlos fuera del repaso). */
export async function seenPuzzleIds(d: JaqueDB = db): Promise<Set<string>> {
  const keys = await d.puzzleAttempts.orderBy('puzzleId').uniqueKeys()
  return new Set(keys as string[])
}

/**
 * Tarjetas vencidas de un tipo que tocan hoy: respeta el tope de repasos por día (MEJ-006). Las que pasan del tope
 * siguen vencidas y salen otro día.
 */
export async function dueCards(kind: SrsCard['kind'], now = new Date(), d: JaqueDB = db) {
  const [due, cap, done] = await Promise.all([
    d.cards.where('due').belowOrEqual(now.getTime()).toArray(),
    getSetting<number>(REVIEW_CAP_KEY, DEFAULT_REVIEW_CAP, d),
    getSetting<ReviewsDone | null>(REVIEWS_DONE_KEY, null, d),
  ])
  const ok = allowedDue(due, cap, doneToday(done, localDay(now)))
  return due.filter((c) => c.kind === kind && ok.has(c.id))
}

/** Aplica una nota FSRS a una tarjeta (creándola si no existe). Un repaso de una tarjeta vencida suma al tope. */
export async function gradeCard(
  kind: SrsCard['kind'],
  id: string,
  ref: string,
  grade: Grade,
  d: JaqueDB = db,
  now = new Date(),
) {
  const old = await d.cards.get(id)
  const card = old ?? newSrsCard(kind, id, ref, now)
  const next = reviewCard(card, grade, now)
  await d.cards.put(next)
  if (old && old.due <= now.getTime() && CAPPED_KINDS.has(kind)) {
    const day = localDay(now)
    await setSetting(REVIEWS_DONE_KEY, bumpDone(await getSetting<ReviewsDone | null>(REVIEWS_DONE_KEY, null, d), day), d, now.getTime())
  }
  return next
}

export async function getSetting<T>(key: string, fallback: T, d: JaqueDB = db): Promise<T> {
  const s = await d.settings.get(key)
  return s ? (s.value as T) : fallback
}

export async function setSetting(key: string, value: unknown, d: JaqueDB = db, now = Date.now()) {
  await d.settings.put({ key, value, updatedAt: now })
}
