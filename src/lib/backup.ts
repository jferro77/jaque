import { db as defaultDb, type JaqueDB } from './db'
import { reviveCard, type SrsCard } from './srs'

/** Exportar / importar / borrar todo el progreso (portabilidad de datos, RGPD). */

const TABLES = ['profile', 'puzzleAttempts', 'cards', 'repertoire', 'lessons', 'links', 'settings', 'games', 'mistakes', 'reviews', 'xp', 'runs', 'achievements'] as const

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

/** Sustituye el progreso local por el de la copia. Si hay cuenta, la siguiente sincronización lo sube. */
export async function importData(data: unknown, d: JaqueDB = defaultDb): Promise<void> {
  const b = data as Backup
  if (!b || b.app !== 'jaque' || b.version !== 1 || typeof b.tables !== 'object') {
    throw new Error('El fichero no es una copia de seguridad de Jaque.')
  }
  await d.transaction('rw', TABLES.map((t) => d.table(t)), async () => {
    for (const t of TABLES) {
      const rows = b.tables[t]
      if (!Array.isArray(rows)) continue
      await d.table(t).clear()
      const fixed = t === 'cards' ? rows.map((c) => reviveCard(c as SrsCard)) : rows
      await d.table(t).bulkPut(fixed)
    }
  })
}

/** Borra todo lo guardado en este dispositivo (incluido el estado de sincronización). */
export async function clearLocalData(d: JaqueDB = defaultDb): Promise<void> {
  await d.transaction('rw', d.tables, async () => {
    for (const t of d.tables) await t.clear()
  })
}
