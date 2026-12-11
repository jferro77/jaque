import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Remote, RemoteRow } from './sync'

/**
 * Cliente de Supabase. Si faltan las variables de entorno la app funciona en modo local
 * (sin cuenta ni sincronización). Ver docs/supabase.md.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined

/** La página se abrió volviendo de iniciar sesión (Google o enlace mágico): se mira antes de que Supabase limpie la URL. */
export const openedFromAuthRedirect = typeof location !== 'undefined' && /access_token=|[?&]code=/.test(location.hash + location.search) && !location.search.includes('lichess=callback')

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        // Implícito: el retorno de Supabase va en el hash y no choca con el `?code=` de Lichess.
        auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true },
      })
    : null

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
