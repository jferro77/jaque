import type { RepSlot } from '../lib/repertoire.ts'
import { startsOf } from '../lib/guideProgress.ts'
import { guideOfRep, GUIDES } from './guideIndex.ts'

/**
 * Las aperturas que se pueden aprender en Jaque, una vez cada una, para recomendarlas y buscarlas por lo que se quiere
 * hacer (docs/plan-aperturas.md, propuestas 7 y 8). Aquí solo hay nombres y dónde se estudian: cómo es cada una sale de
 * partidas y del motor (openingFacts.json, scripts/opening-facts.ts), no se pone a mano.
 */
export interface OpeningEntry {
  id: string
  name: string
  nameEn: string
  slot: RepSlot
  /** Jugadas que la definen: desde esa posición se cuentan las partidas. */
  start: string
  /** Se estudia a fondo con una guía… */
  guide?: string
  /** …o con un repertorio del curso, por nivel de menos a más. Si tiene los dos, se empieza por el repertorio, que es corto. */
  reps?: string[]
}

/** Repertorios que no se recomiendan: con 1.d4 no eliges tú que te jueguen la Nimzoindia. Están en «Elegir repertorio». */
export const NOT_CHOSEN = ['n4-w-nimzo']

export const OPENINGS: OpeningEntry[] = [
  { id: 'danes', name: 'Gambito danés', nameEn: 'Danish Gambit', slot: 'white', start: 'e4 e5 d4 exd4 c3', guide: 'danes' },
  { id: 'alien', name: 'Alien Gambit', nameEn: 'Alien Gambit', slot: 'white', start: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5', guide: 'alien' },
  { id: 'morra', name: 'Gambito Smith-Morra', nameEn: 'Smith-Morra Gambit', slot: 'white', start: 'e4 c5 d4 cxd4 c3', guide: 'morra' },
  { id: 'evans', name: 'Gambito Evans', nameEn: 'Evans Gambit', slot: 'white', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', guide: 'evans' },
  { id: 'escoces', name: 'Gambito escocés', nameEn: 'Scotch Gambit', slot: 'white', start: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', guide: 'escoces' },
  { id: 'rey', name: 'Gambito de Rey', nameEn: 'King’s Gambit', slot: 'white', start: 'e4 e5 f4', guide: 'rey' },
  { id: 'viena', name: 'Gambito Viena', nameEn: 'Vienna Gambit', slot: 'white', start: 'e4 e5 Nc3 Nf6 f4', guide: 'viena' },
  { id: 'abierta', name: 'Siciliana abierta', nameEn: 'Open Sicilian', slot: 'white', start: 'e4 c5 Nf3', guide: 'abierta' },
  { id: 'alapin', name: 'Siciliana Alapin', nameEn: 'Sicilian Alapin', slot: 'white', start: 'e4 c5 c3', guide: 'alapin' },
  { id: 'italiana', name: 'Italiana', nameEn: 'Italian Game', slot: 'white', start: 'e4 e5 Nf3 Nc6 Bc4', guide: 'italiana', reps: ['n1-w-italiana', 'n2-w-pianissimo', 'n3-w-pianissimo'] },
  { id: 'escocesa', name: 'Escocesa', nameEn: 'Scotch Game', slot: 'white', start: 'e4 e5 Nf3 Nc6 d4', guide: 'escocesa', reps: ['n1-w-escocesa'] },
  { id: 'londres', name: 'Sistema Londres', nameEn: 'London System', slot: 'white', start: 'd4 d5 Nf3 Nf6 Bf4', guide: 'londres', reps: ['n2-w-londres'] },
  { id: 'cambio', name: 'Gambito de Dama: Cambio', nameEn: 'Queen’s Gambit: Exchange', slot: 'white', start: 'd4 d5 c4 e6 Nc3 Nf6 cxd5', guide: 'cambio', reps: ['n3-w-qgd-cambio'] },
  { id: 'espanola', name: 'Española', nameEn: 'Ruy Lopez', slot: 'white', start: 'e4 e5 Nf3 Nc6 Bb5', guide: 'espanola', reps: ['n4-w-espanola', 'n5-w-espanola'] },
  { id: 'catalana', name: 'Catalana', nameEn: 'Catalan', slot: 'white', start: 'd4 Nf6 c4 e6 g3', guide: 'catalana', reps: ['n5-w-catalana'] },
  { id: 'stafford', name: 'Gambito Stafford', nameEn: 'Stafford Gambit', slot: 'vsE4', start: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', guide: 'stafford' },
  { id: 'doscaballos', name: 'Dos Caballos', nameEn: 'Two Knights Defense', slot: 'vsE4', start: 'e4 e5 Nf3 Nc6 Bc4 Nf6', guide: 'doscaballos', reps: ['n1-e4-doscaballos', 'n2-e4-doscaballos', 'n3-e4-doscaballos'] },
  { id: 'piano', name: 'Giuoco Piano', nameEn: 'Giuoco Piano', slot: 'vsE4', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5', guide: 'piano', reps: ['n1-e4-piano'] },
  { id: 'escandinava', name: 'Escandinava', nameEn: 'Scandinavian Defense', slot: 'vsE4', start: 'e4 d5', guide: 'escandinava', reps: ['n2-e4-escandinava'] },
  { id: 'caro', name: 'Caro-Kann', nameEn: 'Caro-Kann Defense', slot: 'vsE4', start: 'e4 c6', guide: 'caro', reps: ['n3-e4-caro', 'n4-e4-caro'] },
  { id: 'kan', name: 'Siciliana Kan', nameEn: 'Sicilian Kan', slot: 'vsE4', start: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6', reps: ['n4-e4-kan'], guide: 'kan' },
  { id: 'taimanov', name: 'Siciliana Taimanov', nameEn: 'Sicilian Taimanov', slot: 'vsE4', start: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6', reps: ['n4-e4-taimanov'], guide: 'taimanov' },
  { id: 'berlinesa', name: 'Española: Berlinesa', nameEn: 'Ruy Lopez: Berlin', slot: 'vsE4', start: 'e4 e5 Nf3 Nc6 Bb5 Nf6', guide: 'berlinesa', reps: ['n5-e4-berlinesa'] },
  { id: 'dragon', name: 'Siciliana Dragón', nameEn: 'Sicilian Dragon', slot: 'vsE4', start: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', reps: ['n5-e4-dragon'], guide: 'dragon' },
  { id: 'najdorf', name: 'Siciliana Najdorf', nameEn: 'Sicilian Najdorf', slot: 'vsE4', start: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', reps: ['n5-e4-najdorf'], guide: 'najdorf' },
  { id: 'qgd', name: 'Gambito de Dama Rehusado', nameEn: 'Queen’s Gambit Declined', slot: 'vsD4', start: 'd4 d5 c4 e6', guide: 'qgd', reps: ['n1-d4-qgd', 'n2-d4-qgd', 'n3-d4-qgd'] },
  { id: 'eslava', name: 'Eslava', nameEn: 'Slav Defense', slot: 'vsD4', start: 'd4 d5 c4 c6', guide: 'eslava', reps: ['n3-d4-eslava'] },
  { id: 'indiadama', name: 'India de Dama', nameEn: 'Queen’s Indian Defense', slot: 'vsD4', start: 'd4 Nf6 c4 e6 Nf3 b6', guide: 'indiadama', reps: ['n4-d4-indiadama'] },
  { id: 'nimzo', name: 'Nimzoindia', nameEn: 'Nimzo-Indian Defense', slot: 'vsD4', start: 'd4 Nf6 c4 e6 Nc3 Bb4', guide: 'nimzo', reps: ['n4-d4-nimzo'] },
  { id: 'indiarey', name: 'India de Rey', nameEn: 'King’s Indian Defense', slot: 'vsD4', start: 'd4 Nf6 c4 g6 Nc3 Bg7', reps: ['n5-d4-indiarey'], guide: 'indiarey' },
  { id: 'grunfeld', name: 'Grünfeld', nameEn: 'Grünfeld Defense', slot: 'vsD4', start: 'd4 Nf6 c4 g6 Nc3 d5', reps: ['n5-d4-grunfeld'], guide: 'grunfeld' },
]

/** Jugadas que definen la apertura de una guía o un repertorio, por el `repId` de sus líneas. */
export const startOfRep = (repId: string): string | undefined => startsOfRep(repId)[0]

/** Lo mismo con todos los órdenes de jugadas que llevan a ella; vacío si no se sabe. */
export function startsOfRep(repId: string): string[] {
  const o = OPENINGS.find((x) => x.reps?.includes(repId))
  const g = o ? GUIDES.find((x) => x.id === o.guide) : guideOfRep(repId)
  return o ? [o.start, ...(g?.starts ?? [])] : g ? startsOf(g) : []
}

/** La guía a fondo de la apertura de un repertorio, si la tiene. */
export const guideForRep = (repId: string): string | undefined => OPENINGS.find((x) => x.reps?.includes(repId))?.guide
