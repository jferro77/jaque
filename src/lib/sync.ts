import { db as defaultDb, type JaqueDB } from './db'
import { reviveCard, type SrsCard } from './srs'

/**
 * Sincronización offline-first entre IndexedDB (Dexie) y un almacén remoto (Supabase).
 *
 * Cada registro local se guarda en remoto como una fila `{tbl, key, data, client_ts, deleted}`.
 * Para saber qué ha cambiado se guarda, por registro, el hash del último estado sincronizado
 * ("base") en `syncMeta`. Reglas:
 * - Bajada: si el registro local no ha cambiado desde la base, se aplica el remoto.
 *   Si los dos han cambiado, gana el más reciente (`client_ts` frente a la marca local).
 *   Un borrado local gana frente a una edición remota.
 * - Subida: todo registro cuyo hash difiere de la base se sube; una base sin registro local
 *   se sube como borrado.
 * El cursor de bajada es el `updated_at` del servidor (con margen; aplicar dos veces no cambia nada).
 */

export interface RemoteRow {
  tbl: string
  key: string
  data: unknown
  client_ts: number
  deleted: boolean
  /** Hora del servidor (ISO); la pone la base de datos. */
  updated_at?: string
}

export interface Remote {
  /** Filas con `updated_at >= since` (todas si `since` es null), ordenadas por `updated_at`. */
  pull(since: string | null): Promise<RemoteRow[]>
  push(rows: RemoteRow[]): Promise<void>
}

type Rec = Record<string, unknown>

interface Spec {
  name: 'profile' | 'cards' | 'repertoire' | 'lessons' | 'puzzleAttempts' | 'links' | 'settings' | 'mistakes' | 'xp' | 'runs' | 'achievements'
  key(r: Rec): string
  /** Marca de tiempo (ms) de la última modificación local, para resolver conflictos. */
  stamp(r: Rec): number
  /** Campos que solo existen en local (no se suben ni cuentan en el hash). */
  localOnly?: string[]
  revive?(r: Rec): Rec
}

const num = (v: unknown) => (typeof v === 'number' ? v : 0)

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
  { name: 'lessons', key: (r) => String(r.lessonId), stamp: (r) => num(r.updatedAt) },
  {
    name: 'puzzleAttempts',
    key: (r) => `${r.at}:${r.puzzleId}`,
    stamp: (r) => num(r.at),
    localOnly: ['id'],
  },
  { name: 'links', key: (r) => String(r.id), stamp: (r) => num(r.updatedAt) },
  { name: 'settings', key: (r) => String(r.key), stamp: (r) => num(r.updatedAt) },
  { name: 'mistakes', key: (r) => String(r.id), stamp: (r) => num(r.createdAt) },
  // Gamificación: registros de solo añadir (la racha y los totales se derivan de ellos).
  { name: 'xp', key: (r) => String(r.id), stamp: (r) => num(r.at) },
  { name: 'runs', key: (r) => String(r.id), stamp: (r) => num(r.at) },
  { name: 'achievements', key: (r) => String(r.id), stamp: (r) => num(r.at) },
]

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

/** Hash de 53 bits (cyrb53) en base 36. */
export function hashString(s: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

function strip(spec: Spec, r: Rec): Rec {
  if (!spec.localOnly) return r
  const out = { ...r }
  for (const k of spec.localOnly) delete out[k]
  return out
}

const hashRec = (spec: Spec, r: Rec) => hashString(stableStringify(strip(spec, r)))
const baseId = (tbl: string, key: string) => `b|${tbl}|${key}`

export interface SyncResult {
  pulled: number
  pushed: number
  /** Registros locales cambiados por la bajada. */
  applied: number
}

/** Dueño de los datos locales: evita mezclar el progreso de dos cuentas en un dispositivo. */
export async function deviceOwner(d: JaqueDB = defaultDb): Promise<string | null> {
  return (await d.syncMeta.get('owner'))?.value ?? null
}

/**
 * 'ok' si los datos locales son de este usuario o anónimos (se adoptan y se fusionan con la cuenta);
 * 'other' si pertenecen a otra cuenta (hay que borrar los datos locales antes de sincronizar).
 */
export async function claimDevice(userId: string, d: JaqueDB = defaultDb): Promise<'ok' | 'other'> {
  const owner = await deviceOwner(d)
  if (owner && owner !== userId) return 'other'
  if (!owner) await d.syncMeta.put({ id: 'owner', value: userId })
  return 'ok'
}

const OVERLAP_MS = 30_000

export async function sync(remote: Remote, d: JaqueDB = defaultDb, now = Date.now()): Promise<SyncResult> {
  const cursor = (await d.syncMeta.get('cursor'))?.value ?? null
  const since = cursor ? new Date(Date.parse(cursor) - OVERLAP_MS).toISOString() : null
  const rows = await remote.pull(since)

  const specs = new Map(SYNC_SPECS.map((s) => [s.name as string, s]))
  const tables = SYNC_SPECS.map((s) => d.table(s.name))
  let applied = 0
  let newCursor = cursor

  const toPush: RemoteRow[] = []
  const baseAfterPush: { id: string; hash: string | null }[] = []

  await d.transaction('rw', [...tables, d.syncMeta], async () => {
    const base = new Map<string, string>()
    for (const m of await d.syncMeta.where('id').startsWith('b|').toArray()) base.set(m.id, m.value)

    // Registros locales por clave de sincronización.
    const local = new Map<string, Map<string, Rec>>()
    for (const s of SYNC_SPECS) {
      const m = new Map<string, Rec>()
      for (const r of (await d.table(s.name).toArray()) as Rec[]) m.set(s.key(r), r)
      local.set(s.name, m)
    }

    // 1. Bajada
    for (const row of rows) {
      if (row.updated_at && (!newCursor || row.updated_at > newCursor)) newCursor = row.updated_at
      const spec = specs.get(row.tbl)
      if (!spec) continue
      const m = local.get(spec.name)!
      const bid = baseId(spec.name, row.key)
      const cur = m.get(row.key)
      const localHash = cur ? hashRec(spec, cur) : null
      const baseHash = base.get(bid) ?? null
      const incoming = row.deleted ? null : (spec.revive ?? ((r: Rec) => r))(row.data as Rec)
      const remoteHash = incoming ? hashRec(spec, incoming) : null

      if (remoteHash !== localHash) {
        const localChanged = localHash !== baseHash
        const deletedLocally = localChanged && !cur
        const apply = !localChanged || (!deletedLocally && row.client_ts > spec.stamp(cur!))
        if (!apply) continue
        const table = d.table(spec.name)
        if (incoming) {
          const rec = cur && spec.localOnly ? { ...incoming, ...pick(cur, spec.localOnly) } : incoming
          await table.put(rec)
          m.set(row.key, rec)
        } else if (cur) {
          await table.delete(spec.localOnly ? (cur.id as number) : row.key)
          m.delete(row.key)
        }
        applied++
      }
      if (remoteHash) base.set(bid, remoteHash)
      else base.delete(bid)
      if (remoteHash) await d.syncMeta.put({ id: bid, value: remoteHash })
      else await d.syncMeta.delete(bid)
    }

    // 2. Cambios locales pendientes
    for (const s of SYNC_SPECS) {
      const m = local.get(s.name)!
      for (const [key, r] of m) {
        const h = hashRec(s, r)
        const bid = baseId(s.name, key)
        if (base.get(bid) === h) continue
        toPush.push({
          tbl: s.name,
          key,
          data: JSON.parse(JSON.stringify(strip(s, r))),
          client_ts: s.stamp(r),
          deleted: false,
        })
        baseAfterPush.push({ id: bid, hash: h })
      }
      const prefix = `b|${s.name}|`
      for (const bid of base.keys()) {
        if (!bid.startsWith(prefix)) continue
        const key = bid.slice(prefix.length)
        if (m.has(key)) continue
        toPush.push({ tbl: s.name, key, data: null, client_ts: now, deleted: true })
        baseAfterPush.push({ id: bid, hash: null })
      }
    }
  })

  if (toPush.length) await remote.push(toPush)

  await d.transaction('rw', d.syncMeta, async () => {
    for (const b of baseAfterPush) {
      if (b.hash) await d.syncMeta.put({ id: b.id, value: b.hash })
      else await d.syncMeta.delete(b.id)
    }
    if (newCursor) await d.syncMeta.put({ id: 'cursor', value: newCursor })
    await d.syncMeta.put({ id: 'lastSync', value: new Date(now).toISOString() })
  })

  return { pulled: rows.length, pushed: toPush.length, applied }
}

/**
 * Mensaje para el usuario a partir del error de la sincronización. El servidor rechaza las subidas por encima
 * de la cuota (supabase/migrations/0004_quota.sql) con «Cuota de sincronización superada: …».
 */
export function syncErrorMessage(message: string): string {
  if (/cuota de sincronizaci[oó]n superada/i.test(message)) {
    const what = /20 MB/.test(message) ? 'el espacio máximo (20 MB)' : 'el máximo de registros (50 000)'
    return `Tu cuenta ha llegado a ${what} y los cambios nuevos no se suben a la nube. Siguen guardados en este dispositivo.`
  }
  return message
}

function pick(r: Rec, keys: string[]): Rec {
  const out: Rec = {}
  for (const k of keys) if (r[k] !== undefined) out[k] = r[k]
  return out
}

/** Remoto en memoria: sirve para los tests (simula el servidor con su reloj). */
export function memoryRemote(): Remote & { rows: Map<string, RemoteRow> } {
  const rows = new Map<string, RemoteRow>()
  let clock = Date.parse('2026-01-01T00:00:00Z')
  return {
    rows,
    async pull(since) {
      return [...rows.values()]
        .filter((r) => !since || r.updated_at! >= since)
        .sort((a, b) => (a.updated_at! < b.updated_at! ? -1 : 1))
        .map((r) => structuredClone(r))
    },
    async push(batch) {
      for (const r of batch) {
        clock += 1000
        rows.set(`${r.tbl}|${r.key}`, { ...structuredClone(r), updated_at: new Date(clock).toISOString() })
      }
    },
  }
}
