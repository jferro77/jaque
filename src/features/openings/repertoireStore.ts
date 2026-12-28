import type { RepSlot } from '../../content/repertoires'
import { REPERTOIRES } from '../../content/repertoireData'
import { lineAsSaved, SLOT_COLOR, type RepOption } from '../../lib/repertoire'
import { Chess } from '../../lib/chessjs'
import { sanLineToUci } from '../../lib/chess'
import { db, getSetting, setSetting, type JaqueDB } from '../../lib/db'
import { lineId, type Opening } from '../../lib/openings'
import { ecoForLine, loadOpenings } from './openingsData'

/** Mete las líneas de un repertorio del curso en «Mi repertorio»; las que ya están se quedan como estaban. */
export async function addRepLines(rep: RepOption, book: Opening[], now = Date.now(), d: JaqueDB = db): Promise<string[]> {
  const color = SLOT_COLOR[rep.slot]
  const ids: string[] = []
  const uciOf = (san: string) => sanLineToUci(new Chess().fen(), san.split(' '))
  const saved = new Set(await d.repertoire.toCollection().primaryKeys())
  for (const [i, next] of rep.lines.entries()) {
    const line = lineAsSaved(next, (san) => saved.has(lineId(color, uciOf(san))))
    const uci = uciOf(line.san)
    const id = lineId(color, uci)
    ids.push(id)
    if (!(await d.repertoire.get(id)))
      await d.repertoire.put({ id, name: `${rep.name} — ${line.name}`, eco: ecoForLine(book, uci, rep.eco), color, uci, addedAt: now + i, repId: rep.id })
  }
  return ids
}

/**
 * Empezar a aprender una apertura recomendada: se suma a lo que ya tienes, sin quitar nada. Queda como la elegida de su
 * casilla solo si no habías elegido otra. Devuelve su línea principal, para abrirla.
 */
export async function startRep(id: string, d: JaqueDB = db): Promise<string> {
  const rep = REPERTOIRES.find((r) => r.id === id)!
  const book = await loadOpenings().catch(() => []) // sin conexión, con el ECO del repertorio
  const [main] = await addRepLines(rep, book, Date.now(), d)
  const choice = await getSetting<Partial<Record<RepSlot, string>>>('repertoireChoice', {}, d)
  if (!choice[rep.slot]) await setSetting('repertoireChoice', { ...choice, [rep.slot]: id }, d)
  return main
}
