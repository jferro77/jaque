import { db, getSetting, setSetting } from '../../lib/db'
import { TOURNAMENT_KEY, type Tournament } from '../../lib/tournament'

/**
 * Torneos guardados, del más cercano al más lejano. Cada uno va en su propio ajuste (`tournament:<id>`), así dos
 * dispositivos pueden añadir torneos distintos sin pisarse. El que se creó cuando solo cabía uno sigue en `tournament`.
 */
export async function loadTournaments(): Promise<Tournament[]> {
  const rows = await db.settings.where('key').startsWith(TOURNAMENT_KEY).toArray()
  return rows
    .filter((r) => r.value && (r.key === TOURNAMENT_KEY || r.key.startsWith(`${TOURNAMENT_KEY}:`)))
    .map((r) => r.value as Tournament)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
}

async function keyOf(id: string): Promise<string> {
  const old = await getSetting<Tournament | null>(TOURNAMENT_KEY, null)
  return old?.id === id ? TOURNAMENT_KEY : `${TOURNAMENT_KEY}:${id}`
}

export const saveTournament = async (cup: Tournament) => setSetting(await keyOf(cup.id), cup)

/** Se guarda vacío en vez de borrarse: así la baja llega también a los demás dispositivos. */
export const removeTournament = async (id: string) => setSetting(await keyOf(id), null)
