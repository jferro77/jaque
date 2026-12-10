import { Dexie, type EntityTable } from 'dexie'
import { DEFAULT_GLICKO, updateGlicko, type Glicko } from './glicko'
import type { Color } from './chess'
import { newSrsCard, Rating, reviewCard, type Grade, type SrsCard } from './srs'

/** Progreso local (IndexedDB). La sincronización con Supabase llega en la Fase 3. */

export interface Profile {
  id: 'me'
  puzzle: Glicko
  updatedAt: number
}

export interface PuzzleAttempt {
  id?: number
  puzzleId: string
  puzzleRating: number
  solved: boolean
  ratingAfter: number
  at: number
}

export interface RepertoireLine {
  /** lineId(color, uci) */
  id: string
  name: string
  eco: string
  color: Color
  uci: string[]
  addedAt: number
}

export interface LessonProgress {
  lessonId: string
  completedAt?: number
  /** Último paso visto. */
  step: number
  updatedAt: number
}

export class JaqueDB extends Dexie {
  profile!: EntityTable<Profile, 'id'>
  puzzleAttempts!: EntityTable<PuzzleAttempt, 'id'>
  cards!: EntityTable<SrsCard, 'id'>
  repertoire!: EntityTable<RepertoireLine, 'id'>
  lessons!: EntityTable<LessonProgress, 'lessonId'>

  constructor(name = 'jaque') {
    super(name)
    this.version(1).stores({
      profile: 'id',
      puzzleAttempts: '++id, puzzleId, at',
      cards: 'id, kind, ref, due',
      repertoire: 'id, color',
      lessons: 'lessonId',
    })
  }
}

export const db = new JaqueDB()

export async function getProfile(d: JaqueDB = db): Promise<Profile> {
  return (await d.profile.get('me')) ?? { id: 'me', puzzle: DEFAULT_GLICKO, updatedAt: 0 }
}

/** Registra un intento de puzzle: actualiza el rating y, si se falla, crea/repasa su tarjeta. */
export async function recordPuzzleAttempt(
  puzzle: { id: string; rating: number },
  solved: boolean,
  d: JaqueDB = db,
  now = new Date(),
): Promise<Profile> {
  return d.transaction('rw', d.profile, d.puzzleAttempts, d.cards, async () => {
    const prof = await getProfile(d)
    const next: Profile = {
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

export async function dueCards(kind: SrsCard['kind'], now = new Date(), d: JaqueDB = db) {
  return d.cards.where('due').belowOrEqual(now.getTime()).filter((c) => c.kind === kind).toArray()
}

/** Aplica una nota FSRS a una tarjeta (creándola si no existe). */
export async function gradeCard(
  kind: SrsCard['kind'],
  id: string,
  ref: string,
  grade: Grade,
  d: JaqueDB = db,
  now = new Date(),
) {
  const card = (await d.cards.get(id)) ?? newSrsCard(kind, id, ref, now)
  const next = reviewCard(card, grade, now)
  await d.cards.put(next)
  return next
}
