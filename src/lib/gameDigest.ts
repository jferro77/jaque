import { findConversions, type ConvertSpot } from './convert'
import { db as defaultDb, type JaqueDB } from './db'
import { isRegular } from './gameKind'
import { mySide } from './highlights'
import { buildReport, type Report } from './insights'
import type { GamePerformance } from './strength'

/**
 * Lo que Inicio, el plan y el nivel necesitan de tus partidas, ya calculado. Antes cada pantalla (y cada puzzle
 * resuelto, varias veces) leía todas las partidas y sus análisis (~50 KB cada uno): con cientos, tirones en el móvil.
 * Se calcula una vez y se guarda en memoria hasta que cambia una partida o un análisis (`db.gamesVersion`), también
 * desde otra pestaña. Solo se guardan los resultados: las partidas leídas no se quedan ocupando memoria.
 */
export interface GameDigest {
  imported: number
  /** Partidas con análisis. */
  reviewed: number
  report: Report
  conversions: ConvertSpot[]
  performances: GamePerformance[]
  /** Qué análisis tiene cada partida: `stamp` cambia al repetirlo o al ponerlo al día. */
  analyses: Map<string, { version: number; stamp: string }>
}

const cache = new WeakMap<JaqueDB, { version: number; digest: Promise<GameDigest> }>()

export function loadGameDigest(d: JaqueDB = defaultDb): Promise<GameDigest> {
  const hit = cache.get(d)
  if (hit && hit.version === d.gamesVersion()) return hit.digest
  // La versión se apunta antes de leer: si algo cambia durante la lectura, la siguiente llamada lee de nuevo.
  const entry = { version: d.gamesVersion(), digest: read(d) }
  cache.set(d, entry)
  // Un fallo de lectura no se guarda.
  entry.digest.catch(() => cache.get(d) === entry && cache.delete(d))
  return entry.digest
}

async function read(d: JaqueDB): Promise<GameDigest> {
  const [games, reviews] = await Promise.all([d.games.toArray(), d.reviews.toArray()])
  const byId = new Map(reviews.map((r) => [r.gameId, r]))
  const reviewed = games.flatMap((game) => {
    const review = byId.get(game.id)
    return review ? [{ game, review }] : []
  })
  return {
    imported: games.length,
    reviewed: reviewed.length,
    report: buildReport(reviewed),
    conversions: findConversions(reviewed),
    analyses: new Map(reviewed.map(({ review: r }) => [r.gameId, { version: r.version, stamp: `${r.version}.${r.analyzedAt}` }])),
    // Las partidas contra el entrenador con ayudas, contra bots o de otra modalidad no dicen cuánto juegas (NEW-001).
    performances: reviewed.flatMap(({ game, review }) => {
      const { performance } = mySide(game, review)
      return game.practice || !isRegular(game) || performance === undefined ? [] : [{ performance, playedAt: game.playedAt }]
    }),
  }
}
