import type { Guide } from '../lib/guide.ts'

/** Lo mínimo de cada guía, siempre cargado: para el buscador y la tarjeta de Aperturas. El resto se carga al abrirla. */
export interface GuideEntry extends Pick<Guide, 'id' | 'name' | 'eco' | 'color' | 'start' | 'against'> {
  nameEn: string
  /** Da material a cambio de ataque: van aparte en Aperturas, y cada una tiene su defensa (`against`). */
  gambit?: true
  /** Otras formas de buscarla, sin tildes y en minúsculas. */
  alias: string[]
}

export const GUIDES: GuideEntry[] = [
  { id: 'danes', gambit: true, name: 'Gambito danés', nameEn: 'Danish Gambit', eco: 'C21', color: 'white', start: 'e4 e5 d4 exd4 c3', alias: ['danesa', 'danish', 'gambito nordico', 'nordic'] },
  { id: 'alien', gambit: true, name: 'Alien Gambit', nameEn: 'Alien Gambit', eco: 'B15', color: 'white', start: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5', alias: ['gambito alien', 'alienigena', 'caro-kann', 'caro kann'] },
  { id: 'morra', gambit: true, name: 'Gambito Smith-Morra', nameEn: 'Smith-Morra Gambit', eco: 'B21', color: 'white', start: 'e4 c5 d4 cxd4 c3', alias: ['morra', 'smith morra', 'siciliana', 'sicilian'] },
  { id: 'stafford', gambit: true, name: 'Gambito Stafford', nameEn: 'Stafford Gambit', eco: 'C42', color: 'black', start: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', alias: ['staford', 'petrov', 'petroff', 'rusa', 'russian'] },
  { id: 'evans', gambit: true, name: 'Gambito Evans', nameEn: 'Evans Gambit', eco: 'C51', color: 'white', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', alias: ['italiana', 'italian', 'giuoco piano', 'c52'] },
  { id: 'escoces', gambit: true, name: 'Gambito escocés', nameEn: 'Scotch Gambit', eco: 'C44', color: 'white', start: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', alias: ['escocesa', 'scotch', 'goring', 'c45'] },
  { id: 'rey', gambit: true, name: 'Gambito de Rey', nameEn: 'King’s Gambit', eco: 'C30', color: 'white', start: 'e4 e5 f4', alias: ['gambito del rey', 'kings gambit', 'king\'s gambit', 'falkbeer', 'kieseritzky', 'c31', 'c33', 'c34', 'c36', 'c37', 'c39'] },
  { id: 'viena', gambit: true, name: 'Gambito Viena', nameEn: 'Vienna Gambit', eco: 'C29', color: 'white', start: 'e4 e5 Nc3 Nf6 f4', alias: ['apertura viena', 'vienesa', 'vienna game', 'c25', 'c26', 'c27', 'c28'] },
  { id: 'alapin', name: 'Siciliana Alapin', nameEn: 'Sicilian Alapin', eco: 'B22', color: 'white', start: 'e4 c5 c3', alias: ['alapin', 'siciliana', 'sicilian', 'anti-siciliana', 'antisiciliana', 'anti-sicilian', 'c3 siciliana', 'c3 sicilian'] },
  // Defensas: el mismo gambito desde el otro lado.
  { id: 'contra-danes', against: 'danes', name: 'Contra el gambito danés', nameEn: 'Against the Danish Gambit', eco: 'C21', color: 'black', start: 'e4 e5 d4 exd4 c3', alias: ['danesa', 'danish', 'defensa', 'defence', 'gambito nordico', 'nordic'] },
  { id: 'contra-morra', against: 'morra', name: 'Contra el Smith-Morra', nameEn: 'Against the Smith-Morra', eco: 'B21', color: 'black', start: 'e4 c5 d4 cxd4 c3', alias: ['gambito', 'gambit', 'defensa', 'defence', 'siciliana', 'sicilian'] },
  { id: 'contra-alien', against: 'alien', name: 'Contra el Alien Gambit', nameEn: 'Against the Alien Gambit', eco: 'B15', color: 'black', start: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5', alias: ['gambito alien', 'alienigena', 'defensa', 'defence', 'caro-kann', 'caro kann'] },
  { id: 'contra-stafford', against: 'stafford', name: 'Contra el Stafford', nameEn: 'Against the Stafford', eco: 'C42', color: 'white', start: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', alias: ['gambito', 'gambit', 'staford', 'defensa', 'defence', 'petrov', 'petroff', 'rusa', 'russian'] },
  { id: 'contra-evans', against: 'evans', name: 'Contra el gambito Evans', nameEn: 'Against the Evans Gambit', eco: 'C52', color: 'black', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', alias: ['defensa', 'defence', 'italiana', 'italian', 'giuoco piano', 'c51'] },
  { id: 'contra-escoces', against: 'escoces', name: 'Contra el gambito escocés', nameEn: 'Against the Scotch Gambit', eco: 'C44', color: 'black', start: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', alias: ['defensa', 'defence', 'escocesa', 'scotch', 'dos caballos', 'two knights', 'c56'] },
  { id: 'contra-rey', against: 'rey', name: 'Contra el gambito de Rey', nameEn: 'Against the King’s Gambit', eco: 'C36', color: 'black', start: 'e4 e5 f4', alias: ['gambito del rey', 'kings gambit', 'king\'s gambit', 'defensa', 'defence', 'moderna', 'c33', 'c34'] },
  { id: 'contra-viena', name: 'Contra el gambito Viena', nameEn: 'Against the Vienna Gambit', eco: 'C29', color: 'black', start: 'e4 e5 Nc3 Nf6 f4', against: 'viena', alias: ['apertura viena', 'vienesa', 'vienna game', 'defensa', 'defence', 'c25', 'c26', 'c27', 'c28'] },
]

/** Guía de defensa de un gambito, si la hay. */
export const defenceOf = (id: string): GuideEntry | undefined => GUIDES.find((g) => g.against === id)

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

/** Guías que explican a fondo parte de un repertorio del curso: las de su color cuyo comienzo sale en alguna línea. */
export const guidesInside = (color: GuideEntry['color'], lines: { san: string }[]): GuideEntry[] =>
  GUIDES.filter((g) => !g.against && g.color === color && lines.some((l) => l.san.startsWith(`${g.start} `)))

export const GUIDE_REP = 'g:'
/** Guía de la que viene una línea del repertorio, si viene de una (`repId`). */
export const guideOfRep = (repId: string | undefined): GuideEntry | undefined =>
  repId?.startsWith(GUIDE_REP) ? GUIDES.find((g) => g.id === repId.slice(GUIDE_REP.length)) : undefined
