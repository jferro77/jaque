import type { DBCore, DBCoreMutateRequest, DBCoreTable, Middleware, Table } from 'dexie'
import { reviveCard, type SrsCard } from './srs'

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
   * Debe ser conmutativa: los dos dispositivos llegan al mismo resultado.
   */
  merge?(local: Rec, remote: Rec): Rec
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
  return out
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
  { name: 'settings', key: (r) => String(r.key), stamp: (r) => num(r.updatedAt) },
  { name: 'mistakes', key: (r) => String(r.id), stamp: (r) => num(r.createdAt) },
  // Gamificación: registros de solo añadir (la racha y los totales se derivan de ellos).
  { name: 'xp', key: (r) => String(r.id), stamp: (r) => num(r.at) },
  { name: 'runs', key: (r) => String(r.id), stamp: (r) => num(r.at) },
  { name: 'achievements', key: (r) => String(r.id), stamp: (r) => num(r.at) },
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
