import type { DBCore, DBCoreMutateRequest, DBCoreTable, Middleware, Table } from 'dexie'
import { reviveCard, type SrsCard } from './srs'
import { mergePath, type PathSave } from './lessonPath'
import { mergeMarks, type DayMarks } from './missions'
import { mergeCollection, reviveCollection } from './collection'
import { GUIDE_KEY, mergeGuideProgress, reviveGuideProgress } from './guideProgress'

/**
 * Qué tablas se sincronizan y cómo (ver `sync.ts`), y el registro de cambios pendientes.
 * Va aparte de `sync.ts` porque `db.ts` instala el registro al crear la base de datos.
 */

export type Rec = Record<string, unknown>

export interface Spec {
  name: 'profile' | 'cards' | 'repertoire' | 'lessons' | 'puzzleAttempts' | 'links' | 'settings' | 'mistakes' | 'xp' | 'runs' | 'achievements'
  key(r: Rec): string
  /** Marca de tiempo (ms) de la última modificación local, para resolver conflictos. */
  stamp(r: Rec): number
  /** Campos que solo existen en local (no se suben ni cuentan en el hash). */
  localOnly?: string[]
  revive?(r: Rec): Rec
  /** Busca el registro local por su clave de sincronización (por defecto, la clave primaria). */
  find?(t: Table, key: string): Promise<Rec | undefined>
  /**
   * Fusión por campo cuando el registro ha cambiado en los dos lados (en vez de «gana la marca más reciente»).
   * Debe ser conmutativa: los dos dispositivos llegan al mismo resultado. Si devuelve null se aplica la regla general.
   */
  merge?(local: Rec, remote: Rec): Rec | null
  /**
   * La importación de copias (backup.ts) no tiene base común: solo usa `merge` si es segura sin ella (por defecto,
   * sí). Las tarjetas no: «la que vence antes» dejaría que una copia antigua deshiciera repasos.
   */
  mergeOnImport?: false
}

const num = (v: unknown) => (typeof v === 'number' ? v : 0)

/**
 * Progreso de una lección: una vez completada sigue completada (`completedAt` = la primera compleción) y el paso es
 * el más avanzado. Así un dispositivo desfasado que avanza un paso no pisa la compleción hecha en otro.
 */
export function mergeLesson(a: Rec, b: Rec): Rec {
  const done = [a.completedAt, b.completedAt].filter((v): v is number => typeof v === 'number')
  const out: Rec = { ...a, ...b, step: Math.max(num(a.step), num(b.step)), updatedAt: Math.max(num(a.updatedAt), num(b.updatedAt)) }
  if (done.length) out.completedAt = Math.min(...done)
  else delete out.completedAt
  // Diversión F4: mejores estrellas de la lección.
  const stars = Math.max(num(a.stars), num(b.stars))
  if (stars > 0) out.stars = stars
  else delete out.stars
  return out
}

/** Desempate conmutativo entre dos registros: el de JSON menor (orden de claves estable). */
function tieBreak(a: Rec, b: Rec): Rec {
  return stableStringify(a) <= stableStringify(b) ? a : b
}

/** JSON con claves ordenadas (los jsonb de Postgres no conservan el orden). */
export function stableStringify(v: unknown): string {
  if (v instanceof Date) return JSON.stringify(v.toISOString())
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? 'null' : stableStringify(x))).join(',')}]`
  if (v && typeof v === 'object') {
    const o = v as Rec
    const keys = Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`).join(',')}}`
  }
  return JSON.stringify(v) ?? 'null'
}

/**
 * Tarjeta FSRS repasada en los dos dispositivos sin conexión: el estado de FSRS no se puede combinar campo a campo
 * (y sin el historial de repasos no se puede rehacer), así que se queda la tarjeta entera que vence antes. Así un
 * fallo en un dispositivo no lo borra un «bien» posterior hecho en el otro desde un estado desfasado (JQ-018).
 */
export function mergeCard(a: Rec, b: Rec): Rec {
  const due = (r: Rec) => num(r.due)
  if (due(a) !== due(b)) return due(a) < due(b) ? a : b
  const reps = (r: Rec) => num((r as unknown as SrsCard).card?.reps)
  if (reps(a) !== reps(b)) return reps(a) > reps(b) ? a : b
  return tieBreak(a, b)
}

/** Logro desbloqueado en los dos dispositivos: cuenta la primera vez (si no, la fecha se movía a la más tardía). */
export function mergeAchievement(a: Rec, b: Rec): Rec {
  if (num(a.at) !== num(b.at)) return num(a.at) < num(b.at) ? a : b
  return tieBreak(a, b)
}

interface DayPlanValue {
  day: string
  level: number
  minutes: number
}

/**
 * Ajustes. Solo el plan del día (`dayPlan`) necesita fusión: al abrir la app, cada dispositivo genera su plan
 * de hoy antes de sincronizar, y antes ganaba el último generado, que sustituía al plan que ya se estaba haciendo
 * en el otro (las tareas hechas dejaban de verse). Ahora, del mismo día, nivel y minutos se queda el primero; de días
 * distintos, el más reciente. Si cambian el nivel o los minutos (cambio de ajustes) o es otro ajuste: regla general.
 */
export function mergeSetting(a: Rec, b: Rec): Rec | null {
  // Diversión F4: el camino de lecciones junta cofres y estrellas de jefes de los dos lados.
  if (a.key === 'path' && b.key === 'path') {
    const va = a.value as PathSave | null
    const vb = b.value as PathSave | null
    if (!va || !vb || !Array.isArray(va.chests) || !Array.isArray(vb.chests)) return null
    return { key: 'path', value: mergePath(va, vb), updatedAt: Math.max(num(a.updatedAt), num(b.updatedAt)) }
  }
  // Diversión F5: marcas del día (máximo de cada una) y misiones del día (del mismo día, las elegidas primero).
  if (a.key === 'dayMarks' && b.key === 'dayMarks') {
    const va = a.value as DayMarks | null
    const vb = b.value as DayMarks | null
    if (!va || !vb || typeof va.day !== 'string' || typeof vb.day !== 'string') return null
    return { key: 'dayMarks', value: mergeMarks(va, vb), updatedAt: Math.max(num(a.updatedAt), num(b.updatedAt)) }
  }
  // Diversión F7: vitrina (desbloqueados juntos, equipado el más reciente).
  if (a.key === 'collection' && b.key === 'collection') {
    if (!a.value || !b.value) return null
    return { key: 'collection', value: mergeCollection(reviveCollection(a.value), reviveCollection(b.value)), updatedAt: Math.max(num(a.updatedAt), num(b.updatedAt)) }
  }
  // Guías de apertura: lo aprendido en cualquiera de los dos lados y el nivel más alto.
  if (typeof a.key === 'string' && a.key.startsWith(GUIDE_KEY) && a.key === b.key)
    return { key: a.key, value: mergeGuideProgress(reviveGuideProgress(a.value), reviveGuideProgress(b.value)), updatedAt: Math.max(num(a.updatedAt), num(b.updatedAt)) }
  if (a.key === 'dailyMissions' && b.key === 'dailyMissions') {
    const va = a.value as { day?: unknown; at?: unknown } | null
    const vb = b.value as { day?: unknown; at?: unknown } | null
    if (!va || !vb || typeof va.day !== 'string' || typeof vb.day !== 'string') return null
    if (va.day !== vb.day) return va.day > vb.day ? a : b
    return num(va.at) <= num(vb.at) ? a : b
  }
  if (a.key !== 'dayPlan' || b.key !== 'dayPlan') return null
  const va = a.value as DayPlanValue | null
  const vb = b.value as DayPlanValue | null
  if (!va || !vb || typeof va.day !== 'string' || typeof vb.day !== 'string') return null
  if (va.day !== vb.day) return va.day > vb.day ? a : b
  if (va.level !== vb.level || va.minutes !== vb.minutes) return null
  if (num(a.updatedAt) !== num(b.updatedAt)) return num(a.updatedAt) < num(b.updatedAt) ? a : b
  return tieBreak(a, b)
}

export const SYNC_SPECS: Spec[] = [
  { name: 'profile', key: (r) => String(r.id), stamp: (r) => num(r.updatedAt) },
  {
    name: 'cards',
    key: (r) => String(r.id),
    stamp: (r) => {
      const lr = (r as unknown as SrsCard).card?.last_review
      return lr ? new Date(lr).getTime() : 0
    },
    revive: (r) => reviveCard(r as unknown as SrsCard) as unknown as Rec,
    merge: mergeCard,
    mergeOnImport: false,
  },
  { name: 'repertoire', key: (r) => String(r.id), stamp: (r) => num(r.addedAt) },
  { name: 'lessons', key: (r) => String(r.lessonId), stamp: (r) => num(r.updatedAt), merge: mergeLesson },
  {
    name: 'puzzleAttempts',
    key: (r) => `${r.at}:${r.puzzleId}`,
    stamp: (r) => num(r.at),
    localOnly: ['id'],
    // La clave primaria es un autoincremento local: se busca por el índice `at`.
    find: (t, key) => {
      const i = key.indexOf(':')
      const at = Number(key.slice(0, i))
      const puzzleId = key.slice(i + 1)
      return t.where('at').equals(at).filter((r: Rec) => r.puzzleId === puzzleId).first()
    },
  },
  { name: 'links', key: (r) => String(r.id), stamp: (r) => num(r.updatedAt) },
  { name: 'settings', key: (r) => String(r.key), stamp: (r) => num(r.updatedAt), merge: mergeSetting },
  { name: 'mistakes', key: (r) => String(r.id), stamp: (r) => num(r.createdAt) },
  // Gamificación: registros de solo añadir con id único (la racha, los congeladores y el XP se derivan de ellos).
  { name: 'xp', key: (r) => String(r.id), stamp: (r) => num(r.at) },
  { name: 'runs', key: (r) => String(r.id), stamp: (r) => num(r.at) },
  { name: 'achievements', key: (r) => String(r.id), stamp: (r) => num(r.at), merge: mergeAchievement },
]

/** Marca de «cambio pendiente de subir» de un registro, en `syncMeta`. */
export const MARK_PREFIX = 'd|'
export const markId = (tbl: string, key: string) => `${MARK_PREFIX}${tbl}|${key}`

let seq = 0
/** Valor de la marca: distinto en cada escritura, así la sincronización solo borra las marcas que ya ha procesado. */
const token = () => `${Date.now().toString(36)}.${(seq++).toString(36)}`

/**
 * Registro de cambios (middleware de Dexie): cada escritura o borrado en una tabla sincronizada apunta
 * `d|tabla|clave` en `syncMeta`, en la misma transacción. Así `sync()` solo mira lo que ha cambiado en vez
 * de leer y calcular el hash de todas las tablas cada minuto.
 *
 * Se hace con un middleware y no con `hook('creating'/'updating'/'deleting')` porque los hooks no pueden
 * escribir en `syncMeta` si la transacción no la incluye (p. ej. `db.xp.put(...)` suelto); el middleware
 * la añade a toda transacción de escritura que toque una tabla sincronizada.
 */
export function changeTracker(): Middleware<DBCore> {
  const specs = new Map<string, Spec>(SYNC_SPECS.map((s) => [s.name, s]))
  return {
    stack: 'dbcore',
    name: 'jaque-sync-changes',
    create(down) {
      // Transacciones que incluyen `syncMeta` (las de actualización de versión la incluyen siempre).
      const withMeta = new WeakSet<object>()
      const hasMeta = (trans: object) =>
        withMeta.has(trans) || !!(trans as { objectStoreNames?: DOMStringList }).objectStoreNames?.contains('syncMeta')
      return {
        ...down,
        transaction(stores, mode, options) {
          const add = mode === 'readwrite' && !stores.includes('syncMeta') && stores.some((s) => specs.has(s))
          const all = add ? [...stores, 'syncMeta'] : stores
          const trans = down.transaction(all, mode, options)
          if (all.includes('syncMeta')) withMeta.add(trans)
          return trans
        },
        table(name) {
          const t = down.table(name)
          const spec = specs.get(name)
          if (!spec) return t
          const tracked: DBCoreTable = {
            ...t,
            async mutate(req: DBCoreMutateRequest) {
              if (!hasMeta(req.trans)) return t.mutate(req)
              // De los borrados hace falta el registro para saber su clave de sincronización.
              let recs: Rec[] = []
              if (req.type === 'delete') recs = await t.getMany({ trans: req.trans, keys: req.keys })
              else if (req.type === 'deleteRange')
                recs = (await t.query({ trans: req.trans, values: true, query: { index: t.schema.primaryKey, range: req.range } })).result
              const res = await t.mutate(req)
              if (req.type === 'add' || req.type === 'put') {
                const keys = (req.type === 'put' ? req.updates?.keys : undefined) ?? req.keys ?? []
                recs = req.values.length ? [...req.values] : await t.getMany({ trans: req.trans, keys })
              }
              const keys = new Set(recs.filter(Boolean).map((r) => spec.key(r)))
              if (keys.size) {
                const value = token()
                await down.table('syncMeta').mutate({
                  type: 'put',
                  trans: req.trans,
                  values: [...keys].map((k) => ({ id: markId(name, k), value })),
                })
              }
              return res
            },
          }
          return tracked
        },
      }
    },
  }
}
