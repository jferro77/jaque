import type { Guide } from '../lib/guide.ts'

/** Lo mínimo de cada guía, siempre cargado: para el buscador y la tarjeta de Aperturas. El resto se carga al abrirla. */
export interface GuideEntry extends Pick<Guide, 'id' | 'name' | 'eco' | 'color' | 'start'> {
  nameEn: string
  /** Otras formas de buscarla, sin tildes y en minúsculas. */
  alias: string[]
}

export const GUIDES: GuideEntry[] = [
  { id: 'danes', name: 'Gambito danés', nameEn: 'Danish Gambit', eco: 'C21', color: 'white', start: 'e4 e5 d4 exd4 c3', alias: ['danesa', 'danish', 'gambito nordico', 'nordic'] },
  { id: 'alien', name: 'Alien Gambit', nameEn: 'Alien Gambit', eco: 'B15', color: 'white', start: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5', alias: ['gambito alien', 'alienigena', 'caro-kann', 'caro kann'] },
  { id: 'morra', name: 'Gambito Smith-Morra', nameEn: 'Smith-Morra Gambit', eco: 'B21', color: 'white', start: 'e4 c5 d4 cxd4 c3', alias: ['morra', 'smith morra', 'siciliana', 'sicilian'] },
]

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/** Guías que casan con lo escrito en el buscador (nombre en los dos idiomas, otras formas o código ECO). */
export function findGuides(query: string, list: GuideEntry[] = GUIDES): GuideEntry[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return list.filter((g) => {
    const hay = norm([g.name, g.nameEn, g.eco, ...g.alias].join(' '))
    return words.every((w) => hay.includes(w))
  })
}

export const GUIDE_REP = 'g:'
/** Guía de la que viene una línea del repertorio, si viene de una (`repId`). */
export const guideOfRep = (repId: string | undefined): GuideEntry | undefined =>
  repId?.startsWith(GUIDE_REP) ? GUIDES.find((g) => g.id === repId.slice(GUIDE_REP.length)) : undefined
