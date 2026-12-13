import type { SupabaseClient } from '@supabase/supabase-js'
import type { Remote, RemoteRow } from './sync'

/**
 * Cliente de Supabase. Si faltan las variables de entorno la app funciona en modo local
 * (sin cuenta ni sincronización). Ver docs/supabase.md.
 * La librería (≈200 KB) se descarga aparte con `getSupabase()`, después de pintar la app.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined

/** La página se abrió volviendo de iniciar sesión (Google o enlace mágico): se mira antes de que Supabase limpie la URL. */
export const openedFromAuthRedirect = typeof location !== 'undefined' && /access_token=|[?&]code=/.test(location.hash + location.search) && !location.search.includes('lichess=callback')

/** Hay Supabase configurado (si no, modo local). Se sabe sin cargar la librería. */
export const supabaseConfigured = !!(url && key)

let client: Promise<SupabaseClient | null> | null = null

/**
 * El cliente, creado la primera vez que se pide; null en modo local. Al crearse lee la sesión de la URL
 * (`detectSessionInUrl`): el router conserva el hash, así que la vuelta del enlace mágico y de Google
 * sigue ahí aunque la librería llegue después de pintar.
 */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured) return Promise.resolve(null)
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url!, key!, {
      // Implícito: el retorno de Supabase va en el hash y no choca con el `?code=` de Lichess.
      auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true },
    }),
  )
  return client
}

const PAGE = 1000
const BATCH = 500

export function supabaseRemote(client: SupabaseClient, userId: string): Remote {
  return {
    async pull(since) {
      const out: RemoteRow[] = []
      for (let from = 0; ; from += PAGE) {
        let q = client
          .from('sync_records')
          .select('tbl,key,data,client_ts,deleted,updated_at')
          .order('updated_at')
          .order('tbl')
          .order('key')
          .range(from, from + PAGE - 1)
        if (since) q = q.gte('updated_at', since)
        const { data, error } = await q
        if (error) throw new Error(error.message)
        out.push(...(data as RemoteRow[]))
        if (data.length < PAGE) break
      }
      return out
    },
    async push(rows) {
      for (let i = 0; i < rows.length; i += BATCH) {
        const batch = rows.slice(i, i + BATCH).map((r) => ({ ...r, user_id: userId }))
        const { error } = await client.from('sync_records').upsert(batch, { onConflict: 'user_id,tbl,key' })
        if (error) throw new Error(error.message)
      }
    },
  }
}
