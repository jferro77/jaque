import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'
import { GUIDE_REP, TRAP_REP } from '../../content/guideIndex'
import { sanLineToUci } from '../../lib/chess'
import { Chess } from '../../lib/chessjs'
import { db, getSetting, gradeCard, setSetting, type JaqueDB, type RepertoireLine } from '../../lib/db'
import { GUIDE_KEY, guideTurn, NO_PROGRESS, reviveGuideProgress, sansOf, type Depth, type Guide, type GuideLine, type GuideProgress } from '../../lib/guide'
import { lineId, openingCardId } from '../../lib/openings'
import { Rating } from '../../lib/srs'
import { t } from '../../i18n'

const read = async (id: string, d: JaqueDB = db) => reviveGuideProgress(await getSetting<unknown>(GUIDE_KEY + id, null, d))

/** Progreso de una guía, al día aunque cambie en otra pestaña o al sincronizar; undefined mientras se lee. */
export function useGuideProgress(id: string): GuideProgress | undefined {
  const [p, setP] = useState<{ id: string; value: GuideProgress }>()
  useEffect(() => {
    const sub = liveQuery(() => read(id)).subscribe({
      next: (value) => setP({ id, value }),
      error: (e) => {
        console.error('[jaque] Guía:', e)
        setP({ id, value: NO_PROGRESS })
      },
    })
    return () => sub.unsubscribe()
  }, [id])
  return p?.id === id ? p.value : undefined
}

/** Partes hechas de cada guía empezada, con una sola lectura para toda la lista; undefined mientras se lee. */
export function useGuidesDone(): Record<string, number> | undefined {
  const [done, setDone] = useState<Record<string, number>>()
  useEffect(() => {
    const sub = liveQuery(() => db.settings.where('key').startsWith(GUIDE_KEY).toArray()).subscribe({
      next: (rows) => setDone(Object.fromEntries(rows.map((r) => [r.key.slice(GUIDE_KEY.length), Object.keys(reviveGuideProgress(r.value).done).length]))),
      error: (e) => {
        console.error('[jaque] Guías:', e)
        setDone({})
      },
    })
    return () => sub.unsubscribe()
  }, [])
  return done
}

async function update(id: string, f: (p: GuideProgress) => GuideProgress, d: JaqueDB) {
  await d.transaction('rw', d.settings, d.syncMeta, async () => setSetting(GUIDE_KEY + id, f(await read(id, d)), d))
}

/** Cambia de nivel sin perder nada de lo hecho. */
export const setGuideDepth = (id: string, depth: Depth, d: JaqueDB = db) => update(id, (p) => ({ ...p, depth }), d)

export const markGuidePart = (id: string, key: string, d: JaqueDB = db) => update(id, (p) => ({ ...p, done: { ...p.done, [key]: p.done[key] ?? Date.now() } }), d)

/** Línea del repertorio que sale de una línea de la guía. */
export function repLine(g: Guide, l: GuideLine): Omit<RepertoireLine, 'addedAt'> {
  const uci = sanLineToUci(new Chess().fen(), sansOf(l.san))
  return { id: lineId(g.color, uci), name: `${g.name} — ${l.trap ? t('Trampa: {name}', { name: l.name }) : l.name}`, eco: g.eco, color: g.color, uci, repId: (g.repId ?? GUIDE_REP + g.id) + (l.trap ? TRAP_REP : '') }
}

/**
 * Línea aprendida: entra en el repertorio (si ya estaba, se queda como estaba) y sus jugadas pasan al repaso. Las
 * jugadas anteriores a la desviación ya se repasan en la línea principal: no se repiten en cada una.
 */
export async function learnGuideLine(g: Guide, l: GuideLine, errors: ReadonlySet<number>, d: JaqueDB = db): Promise<void> {
  const line = repLine(g, l)
  if (!(await d.repertoire.get(line.id))) await d.repertoire.put({ ...line, addedAt: Date.now() })
  for (let i = l.from; i < line.uci.length; i++)
    if (guideTurn(g.color, i)) await gradeCard('opening', openingCardId(line.id, i), line.id, errors.has(i) ? Rating.Again : Rating.Good, d)
}

/**
 * Una línea jugada de memoria entre dos medias jugadas: se apunta en sus repasos. Lo que aún no se ha aprendido no deja
 * ninguno. `dueOnly`: de lo acertado solo cuenta lo que tocaba repasar (cuando se pasa varias veces por el mismo camino).
 */
export async function gradeRecall(lineId: string, errors: ReadonlySet<number>, { from = 0, to = Infinity, dueOnly = false } = {}, d: JaqueDB = db): Promise<void> {
  const now = Date.now()
  const cards = await d.cards.where('ref').equals(lineId).toArray()
  for (const c of cards) {
    const ply = Number(c.id.slice(c.id.lastIndexOf('#') + 1))
    if (ply < from || ply >= to || (dueOnly && !errors.has(ply) && c.due > now)) continue
    await gradeCard('opening', c.id, lineId, errors.has(ply) ? Rating.Again : Rating.Good, d)
  }
}

/** Medias jugadas de una línea que se repasan: todas, salvo en las de guía ya aprendidas (solo las que tienen tarjeta). */
export async function gradablePlies(line: Pick<RepertoireLine, 'id' | 'repId'>, plies: number[]): Promise<number[]> {
  if (!line.repId?.startsWith(GUIDE_REP)) return plies
  const have = new Set((await db.cards.where('ref').equals(line.id).toArray()).map((c) => c.id))
  return have.size ? plies.filter((i) => have.has(openingCardId(line.id, i))) : plies
}
