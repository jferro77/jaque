import { db as defaultDb, type JaqueDB, type Profile, type PuzzleAttempt } from './db'
import { replayRating } from './glicko'
import type { IndexableType } from 'dexie'
import { MARK_PREFIX, SYNC_SPECS, type Rec, type Spec } from './syncSpecs'
import { t } from '../i18n/index.ts'

/**
 * Sincronización offline-first entre IndexedDB (Dexie) y un almacén remoto (Supabase).
 *
 * Cada registro local se guarda en remoto como una fila `{tbl, key, data, client_ts, deleted}`.
 * Para saber qué ha cambiado se guarda, por registro, el hash del último estado sincronizado
 * ("base") en `syncMeta`. Reglas:
 * - Bajada: si el registro local no ha cambiado desde la base, se aplica el remoto.
 *   Si los dos han cambiado, gana el más reciente (`client_ts` frente a la marca local).
 *   Un borrado local gana frente a una edición remota.
 *   Un `client_ts` más de 24 h en el futuro (reloj del otro dispositivo mal puesto) no se cree: se usa
 *   la hora del servidor.
 * - Subida: todo registro cuyo hash difiere de la base se sube; una base sin registro local
 *   se sube como borrado. Solo se miran los registros marcados como cambiados (`d|tabla|clave`, ver
 *   `changeTracker` en syncSpecs.ts); la primera vez (sin cursor) se recorre todo.
 * - Rating de puzzles: si los dos lados han jugado puzzles desde la última vez, se recalcula con todos
 *   los intentos (el perfil es un único registro y si no ganaría uno y se perderían los del otro).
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

export { SYNC_SPECS }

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
/** Un `client_ts` más adelantado que esto respecto a nuestro reloj no es de fiar. */
const MAX_CLOCK_SKEW_MS = 24 * 3600_000
/** Marca en syncMeta: ya se hizo una pasada completa con el registro de cambios activo. */
const TRACKED = 'tracked'

/** Marca de tiempo de una fila remota para resolver conflictos, sin creer relojes muy adelantados. */
export function remoteStamp(row: RemoteRow, now: number): number {
  if (row.client_ts <= now + MAX_CLOCK_SKEW_MS) return row.client_ts
  const server = row.updated_at ? Date.parse(row.updated_at) : NaN
  return Number.isFinite(server) ? server : now
}

export async function sync(remote: Remote, d: JaqueDB = defaultDb, now = Date.now()): Promise<SyncResult> {
  const cursor = (await d.syncMeta.get('cursor'))?.value ?? null
  // Sin cursor (primera vez, datos borrados o de antes del registro de cambios) se recorre todo.
  const full = !cursor || !(await d.syncMeta.get(TRACKED))
  const since = cursor ? new Date(Date.parse(cursor) - OVERLAP_MS).toISOString() : null
  const rows = await remote.pull(since)

  const specs = new Map(SYNC_SPECS.map((s) => [s.name as string, s]))
  const tables = SYNC_SPECS.map((s) => d.table(s.name))
  let applied = 0
  let newCursor = cursor

  const toPush: RemoteRow[] = []
  const baseAfterPush: { id: string; hash: string | null }[] = []
  /** Marcas procesadas con el valor que tenían (si cambia mientras se sube, se queda para la próxima). */
  const marksSeen = new Map<string, string>()

  await d.transaction('rw', [...tables, d.syncMeta], async () => {
    // Registros locales (por tabla y clave de sincronización) y bases que hacen falta: todo en la pasada
    // completa; si no, solo los que llegan y los marcados como cambiados. Lecturas y escrituras en bloque.
    const local = new Map<string, Map<string, Rec>>(SYNC_SPECS.map((s) => [s.name, new Map()]))
    const base = new Map<string, string>()
    /** Claves marcadas como cambiadas, por tabla. */
    const marked = new Map<string, Set<string>>(SYNC_SPECS.map((s) => [s.name, new Set()]))
    const readMarks = async () => {
      for (const m of await d.syncMeta.where('id').startsWith(MARK_PREFIX).toArray()) {
        marksSeen.set(m.id, m.value)
        const sep = m.id.indexOf('|', MARK_PREFIX.length)
        marked.get(m.id.slice(MARK_PREFIX.length, sep))?.add(m.id.slice(sep + 1))
      }
    }
    await readMarks()

    if (full) {
      for (const m of await d.syncMeta.where('id').startsWith('b|').toArray()) base.set(m.id, m.value)
      for (const s of SYNC_SPECS) {
        const m = local.get(s.name)!
        for (const r of (await d.table(s.name).toArray()) as Rec[]) m.set(s.key(r), r)
      }
    } else {
      const wanted = new Map<string, Set<string>>(SYNC_SPECS.map((s) => [s.name, new Set(marked.get(s.name))]))
      for (const row of rows) wanted.get(row.tbl)?.add(row.key)
      const bids: string[] = []
      for (const s of SYNC_SPECS) {
        const keys = [...wanted.get(s.name)!]
        if (!keys.length) continue
        bids.push(...keys.map((k) => baseId(s.name, k)))
        const m = local.get(s.name)!
        const t = d.table(s.name)
        const found = (
          s.name === 'puzzleAttempts'
            ? await t.where('at').anyOf([...new Set(keys.map((k) => Number(k.slice(0, k.indexOf(':')))))]).toArray()
            : await t.bulkGet(keys)
        ) as (Rec | undefined)[]
        for (const r of found) if (r && wanted.get(s.name)!.has(s.key(r))) m.set(s.key(r), r)
      }
      const metas = await d.syncMeta.bulkGet(bids)
      metas.forEach((m, i) => m && base.set(bids[i], m.value))
    }

    // Intentos de puzzle sin subir (antes de la bajada): si también llegan del otro lado, hay que fusionar el rating.
    const attemptsSpec = specs.get('puzzleAttempts')!
    const pendingAttempts = full
      ? [...local.get('puzzleAttempts')!].some(([key, r]) => base.get(baseId('puzzleAttempts', key)) !== hashRec(attemptsSpec, r))
      : marked.get('puzzleAttempts')!.size > 0
    let remoteAttempts = false

    // 1. Bajada
    const puts = new Map<string, Rec[]>()
    const dels = new Map<string, IndexableType[]>()
    const touched = new Set<string>()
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
        // Cambiado en los dos lados y con fusión por campo: se combinan (y el resultado se sube en el paso 3).
        const merge = localChanged && cur && incoming && spec.merge ? spec.merge(cur, incoming) : null
        const apply = !!merge || !localChanged || (!deletedLocally && remoteStamp(row, now) > Math.min(spec.stamp(cur!), now))
        if (!apply) continue
        if (incoming) {
          const rec = merge ?? (cur && spec.localOnly ? { ...incoming, ...pick(cur, spec.localOnly) } : incoming)
          if (!puts.has(spec.name)) puts.set(spec.name, [])
          puts.get(spec.name)!.push(rec)
          m.set(row.key, rec)
          if (spec.name === 'puzzleAttempts' && !cur) remoteAttempts = true
        } else if (cur) {
          if (!dels.has(spec.name)) dels.set(spec.name, [])
          dels.get(spec.name)!.push(spec.localOnly ? (cur.id as number) : row.key)
          m.delete(row.key)
        }
        applied++
      }
      if (baseHash !== remoteHash) {
        if (remoteHash) base.set(bid, remoteHash)
        else base.delete(bid)
        touched.add(bid)
      }
    }
    for (const [t, recs] of puts) await d.table(t).bulkPut(recs)
    for (const [t, keys] of dels) await d.table(t).bulkDelete(keys)
    const bput = [...touched].filter((id) => base.has(id))
    const bdel = [...touched].filter((id) => !base.has(id))
    if (bput.length) await d.syncMeta.bulkPut(bput.map((id) => ({ id, value: base.get(id)! })))
    if (bdel.length) await d.syncMeta.bulkDelete(bdel)

    // 2. Rating de puzzles jugados sin conexión en los dos lados: se rehace con todos los intentos.
    if (pendingAttempts && remoteAttempts) {
      const attempts = (await d.puzzleAttempts.toArray()) as PuzzleAttempt[]
      const prof = (await d.profile.get('me')) as Profile | undefined
      const merged: Profile = {
        ...(prof ?? { id: 'me' }),
        id: 'me',
        puzzle: replayRating(attempts, prof?.seed),
        updatedAt: Math.max(prof?.updatedAt ?? 0, ...attempts.map((a) => a.at)) + 1,
      }
      await d.profile.put(merged)
      local.get('profile')!.set('me', merged as unknown as Rec)
      marked.get('profile')!.add('me')
      applied++
    }

    // Marcas otra vez: las escrituras de la bajada también apuntan las suyas (se consumen ya).
    if (puts.size || dels.size || applied) await readMarks()

    // 3. Cambios locales pendientes
    const queue = (s: Spec, key: string) => {
      const r = local.get(s.name)!.get(key)
      const bid = baseId(s.name, key)
      const b = base.get(bid)
      if (r) {
        const h = hashRec(s, r)
        if (b === h) return
        toPush.push({ tbl: s.name, key, data: JSON.parse(JSON.stringify(strip(s, r))), client_ts: s.stamp(r), deleted: false })
        baseAfterPush.push({ id: bid, hash: h })
      } else if (b) {
        // Base sin registro local: se borró aquí.
        toPush.push({ tbl: s.name, key, data: null, client_ts: now, deleted: true })
        baseAfterPush.push({ id: bid, hash: null })
      }
    }
    for (const s of SYNC_SPECS) {
      if (full) {
        const prefix = `b|${s.name}|`
        const keys = new Set(local.get(s.name)!.keys())
        for (const bid of base.keys()) if (bid.startsWith(prefix)) keys.add(bid.slice(prefix.length))
        for (const key of keys) queue(s, key)
      } else for (const key of marked.get(s.name)!) queue(s, key)
    }
  })

  if (toPush.length) await remote.push(toPush)

  await d.transaction('rw', d.syncMeta, async () => {
    const put = baseAfterPush.filter((b) => b.hash).map((b) => ({ id: b.id, value: b.hash! }))
    const del = baseAfterPush.filter((b) => !b.hash).map((b) => b.id)
    if (put.length) await d.syncMeta.bulkPut(put)
    if (del.length) await d.syncMeta.bulkDelete(del)
    const ids = [...marksSeen.keys()]
    const cur = await d.syncMeta.bulkGet(ids)
    const done = ids.filter((id, i) => cur[i]?.value === marksSeen.get(id))
    if (done.length) await d.syncMeta.bulkDelete(done)
    if (newCursor) await d.syncMeta.put({ id: 'cursor', value: newCursor })
    if (full) await d.syncMeta.put({ id: TRACKED, value: new Date(now).toISOString() })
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
    const what = /20 MB/.test(message) ? t('el espacio máximo (20 MB)') : t('el máximo de registros (50 000)')
    return t('Tu cuenta ha llegado a {what} y los cambios nuevos no se suben a la nube. Siguen guardados en este dispositivo.', { what })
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
