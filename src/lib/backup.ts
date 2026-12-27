import { db as defaultDb, type JaqueDB } from './db'
import { reviveCard, type SrsCard } from './srs'
import { SYNC_SPECS } from './sync'
import { refreshGameStats } from './gameStatsCache'
import { RULES_KEY } from './gameEvals'
import { t } from '../i18n/index.ts'

type Rec = Record<string, unknown>

/** Exportar / importar / borrar todo el progreso (portabilidad de datos, RGPD). */

const TABLES = ['profile', 'puzzleAttempts', 'cards', 'repertoire', 'lessons', 'links', 'settings', 'games', 'mistakes', 'reviews', 'xp', 'runs', 'achievements', 'variations', 'visionStats', 'repReplies'] as const

export interface Backup {
  app: 'jaque'
  version: 1
  exportedAt: string
  tables: Partial<Record<(typeof TABLES)[number], unknown[]>>
}

export async function exportData(d: JaqueDB = defaultDb, now = new Date()): Promise<Backup> {
  const tables: Backup['tables'] = {}
  for (const t of TABLES) tables[t] = await d.table(t).toArray()
  return JSON.parse(JSON.stringify({ app: 'jaque', version: 1, exportedAt: now.toISOString(), tables }))
}

/**
 * Fusiona la copia con el progreso local (no borra nada). Si un registro está en los dos lados, gana el
 * modificado más tarde según la marca de `SYNC_SPECS` (empate: se queda el local); las tablas que no se
 * sincronizan (partidas importadas, análisis) se sobrescriben con la copia. Así no quedan "bases" de
 * sincronización sin registro local, que la siguiente sincronización subiría como borrados.
 */
export async function importData(data: unknown, d: JaqueDB = defaultDb): Promise<void> {
  const b = data as Backup
  if (!b || b.app !== 'jaque' || b.version !== 1 || typeof b.tables !== 'object') {
    throw new Error(t('El fichero no es una copia de seguridad de Jaque.'))
  }
  const specs = new Map(SYNC_SPECS.map((s) => [s.name as string, s]))
  await d.transaction('rw', TABLES.map((t) => d.table(t)), async () => {
    for (const t of TABLES) {
      const raw = b.tables[t]
      if (!Array.isArray(raw)) continue
      const rows = (t === 'cards' ? raw.map((c) => reviveCard(c as SrsCard)) : raw) as Rec[]
      const spec = specs.get(t)
      if (!spec) {
        await d.table(t).bulkPut(rows)
        continue
      }
      // Registros locales por clave de sincronización (en los intentos de puzzle el id es local y autoincremental).
      const local = new Map<string, Rec>()
      for (const r of (await d.table(t).toArray()) as Rec[]) local.set(spec.key(r), r)
      const put: Rec[] = []
      for (const r of rows) {
        const cur = local.get(spec.key(r))
        const m = cur && spec.merge && spec.mergeOnImport !== false ? spec.merge(cur, r) : null
        if (m) {
          put.push(m)
          local.set(spec.key(r), m)
          continue
        }
        if (cur && spec.stamp(cur) >= spec.stamp(r)) continue
        if (spec.localOnly) {
          const rec = { ...r }
          for (const k of spec.localOnly) delete rec[k]
          if (cur) for (const k of spec.localOnly) if (cur[k] !== undefined) rec[k] = cur[k]
          put.push(rec)
        } else put.push(r)
        local.set(spec.key(r), r)
      }
      if (put.length) await d.table(t).bulkPut(put)
    }
  })
  await refreshGameStats(d)
  // La copia puede traer análisis hechos con reglas anteriores: que se pongan al día al volver a abrir la app.
  try {
    localStorage.removeItem(RULES_KEY)
  } catch {
    /* sin localStorage (tests, modo privado) */
  }
  // NEW-009: una copia anterior a `repReplies` trae partidas analizadas sin sus huecos: que se vuelvan a contar
  // (el recuento no repite partidas, así que repetirlo con una copia nueva no cambia nada).
  forgetRepRepliesBackfill()
}

const REP_BACKFILL_KEY = 'jaque:rep-replies-v1'
function forgetRepRepliesBackfill() {
  try {
    localStorage.removeItem(REP_BACKFILL_KEY)
  } catch {
    /* sin localStorage (tests, modo privado) */
  }
}

/** Borra todo lo guardado en este dispositivo (incluido el estado de sincronización). */
export async function clearLocalData(d: JaqueDB = defaultDb): Promise<void> {
  await d.transaction('rw', d.tables, async () => {
    // syncMeta al final: borrar las demás tablas apunta allí sus cambios pendientes.
    for (const t of d.tables) if (t.name !== 'syncMeta') await t.clear()
    await d.syncMeta.clear()
  })
  // La partida a medias contra el entrenador (NEW-001) vive en localStorage: también es progreso de este dispositivo.
  try {
    localStorage.removeItem('jaque:play-current')
    // La partida que se está apuntando (`RecordGame.tsx`).
    localStorage.removeItem('jaque:record')
  } catch {
    /* sin localStorage (tests, modo privado) */
  }
  forgetRepRepliesBackfill()
}
