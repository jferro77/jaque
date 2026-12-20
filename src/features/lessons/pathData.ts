import { useEffect, useState } from 'react'
import { db, dueCards, getSetting } from '../../lib/db'
import { LESSONS } from '../../content/lessons'
import { buildUnits, crackedLessons, EMPTY_PATH, pathView, type PathSave, type UnitView } from '../../lib/lessonPath'
import type { RichIconName } from '../../ui/RichIcon'
import { PILLAR_NAMES } from './look'

/** Icono detallado de cada pilar en los nodos del camino. */
export const PILLAR_RICH: Record<string, RichIconName> = {
  TAC: 'knight',
  CAL: 'bulb',
  FIN: 'crown',
  EST: 'target',
  MED: 'bolt',
  ANA: 'puzzle',
  APE: 'book',
}

export const TITLES = new Map(LESSONS.map((l) => [l.id, l.title]))

/** Nombre de una unidad: el pilar y, si el pilar tiene varias, el número de parte. */
export const unitName = (pillar: string, part: number, parts: number) => (parts > 1 ? `${PILLAR_NAMES[pillar] ?? pillar} ${part}` : (PILLAR_NAMES[pillar] ?? pillar))

/** Lee el progreso del camino de un nivel: lecciones hechas (con estrellas), lecciones agrietadas, cofres y jefes. */
export async function readPath(level: number): Promise<{ view: UnitView[]; save: PathSave }> {
  const [lessons, due, saved] = await Promise.all([db.lessons.toArray(), dueCards('lesson'), getSetting<PathSave>('path', EMPTY_PATH)])
  const done = new Map(lessons.filter((l) => l.completedAt).map((l) => [l.lessonId, l.stars ?? 0]))
  const save = { ...EMPTY_PATH, ...saved }
  return { view: pathView(buildUnits(LESSONS, level), { done, due: crackedLessons(due), save }), save }
}

/** El camino de un nivel, con `reload` para releerlo (tras abrir un cofre). */
export function usePath(level: number) {
  const [state, setState] = useState<{ level: number; view: UnitView[]; save: PathSave } | null>(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    readPath(level).then(
      (r) => alive && setState({ level, ...r }),
      (e) => console.error('[jaque] Camino:', e),
    )
    return () => {
      alive = false
    }
  }, [level, tick])
  const cur = state?.level === level ? state : null
  return { view: cur?.view ?? null, save: cur?.save ?? EMPTY_PATH, reload: () => setTick((n) => n + 1) }
}
