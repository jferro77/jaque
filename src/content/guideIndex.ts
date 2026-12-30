import type { Guide } from '../lib/guide.ts'
import { inOpening, startsOf } from '../lib/guideProgress.ts'

/** Lo mínimo de cada guía, siempre cargado: para el buscador y la tarjeta de Aperturas. El resto se carga al abrirla. */
export interface GuideEntry extends Pick<Guide, 'id' | 'name' | 'eco' | 'color' | 'start' | 'starts' | 'against' | 'met'> {
  nameEn: string
  /** Da material a cambio de ataque: van aparte en Aperturas, y cada una tiene su defensa (`against`). */
  gambit?: true
  /** Guías que siguen donde esta acaba, o que te tocan con la misma primera jugada. */
  see?: string[]
  /** Otras formas de buscarla, sin tildes y en minúsculas. */
  alias: string[]
}

export const GUIDES: GuideEntry[] = [
  { id: 'danes', gambit: true, name: 'Gambito danés', nameEn: 'Danish Gambit', eco: 'C21', color: 'white', start: 'e4 e5 d4 exd4 c3', alias: ['danesa', 'danish', 'gambito nordico', 'nordic'] },
  { id: 'alien', gambit: true, name: 'Alien Gambit', nameEn: 'Alien Gambit', eco: 'B15', color: 'white', start: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5', alias: ['gambito alien', 'alienigena', 'caro-kann', 'caro kann'] },
  { id: 'morra', gambit: true, name: 'Gambito Smith-Morra', nameEn: 'Smith-Morra Gambit', eco: 'B21', color: 'white', start: 'e4 c5 d4 cxd4 c3', alias: ['morra', 'smith morra', 'siciliana', 'sicilian'] },
  { id: 'stafford', gambit: true, name: 'Gambito Stafford', nameEn: 'Stafford Gambit', eco: 'C42', color: 'black', start: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', alias: ['staford', 'petrov', 'petroff', 'rusa', 'russian'] },
  { id: 'evans', gambit: true, name: 'Gambito Evans', nameEn: 'Evans Gambit', eco: 'C51', color: 'white', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', alias: ['italiana', 'italian', 'giuoco piano', 'c52'] },
  { id: 'escoces', gambit: true, see: ['escocesa'], name: 'Gambito escocés', nameEn: 'Scotch Gambit', eco: 'C44', color: 'white', start: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', alias: ['escocesa', 'scotch', 'goring', 'c45'] },
  { id: 'rey', gambit: true, name: 'Gambito de Rey', nameEn: 'King’s Gambit', eco: 'C30', color: 'white', start: 'e4 e5 f4', alias: ['gambito del rey', 'kings gambit', 'king\'s gambit', 'falkbeer', 'kieseritzky', 'c31', 'c33', 'c34', 'c36', 'c37', 'c39'] },
  { id: 'viena', gambit: true, name: 'Gambito Viena', nameEn: 'Vienna Gambit', eco: 'C29', color: 'white', start: 'e4 e5 Nc3 Nf6 f4', alias: ['apertura viena', 'vienesa', 'vienna game', 'c25', 'c26', 'c27', 'c28'] },
  { id: 'alapin', see: ['abierta'], name: 'Siciliana Alapin', nameEn: 'Sicilian Alapin', eco: 'B22', color: 'white', start: 'e4 c5 c3', alias: ['anti-siciliana', 'antisiciliana', 'anti-sicilian', 'c3'] },
  { id: 'abierta', see: ['alapin'], name: 'Siciliana abierta', nameEn: 'Open Sicilian', eco: 'B27', color: 'white', start: 'e4 c5 Nf3', alias: ['siciliana', 'sicilian', 'contra la siciliana', 'against the sicilian', 'sveshnikov', 'kalashnikov', 'scheveningen', 'clasica', 'classical', 'dragon acelerado', 'accelerated dragon', 'yugoslavo', 'yugoslav', 'ataque ingles', 'english attack', 'richter', 'okelly', 'nimzowitsch', 'cuatro caballos', 'four knights', 'b28', 'b29', 'b32', 'b33', 'b50', 'b54', 'b56'] },
  { id: 'italiana', see: ['evans', 'escoces'], name: 'Italiana', nameEn: 'Italian Game', eco: 'C50', color: 'white', start: 'e4 e5 Nf3 Nc6 Bc4', alias: ['giuoco piano', 'giuoco pianissimo', 'pianissimo', 'italian', 'dos caballos', 'two knights', 'c53', 'c54', 'c55'] },
  { id: 'escocesa', see: ['escoces'], name: 'Escocesa', nameEn: 'Scotch Game', eco: 'C45', color: 'white', start: 'e4 e5 Nf3 Nc6 d4', alias: ['scotch', 'escoces', 'apertura escocesa', 'c44'] },
  { id: 'espanola', see: ['italiana', 'escocesa', 'contra-stafford'], name: 'Española', nameEn: 'Ruy Lopez', eco: 'C60', color: 'white', start: 'e4 e5 Nf3 Nc6 Bb5', alias: ['ruy lopez', 'ruy', 'spanish', 'apertura espanola', 'ab5', 'bb5', 'berlinesa', 'berlin', 'marshall', 'breyer', 'zaitsev', 'steinitz', 'schliemann', 'c61', 'c62', 'c63', 'c64', 'c65', 'c68', 'c70', 'c77', 'c78', 'c80', 'c84', 'c88', 'c89', 'c92', 'c95'] },
  { id: 'doscaballos', see: ['contra-alfil', 'contra-vienesa', 'contra-escoces', 'berlinesa'], name: 'Dos Caballos', nameEn: 'Two Knights Defense', eco: 'C55', color: 'black', start: 'e4 e5 Nf3 Nc6 Bc4 Nf6', alias: ['italiana', 'italian', 'contra la italiana', 'against the italian', 'fried liver', 'higado frito', 'prusiana', 'c56', 'c57', 'c58', 'c59'] },
  { id: 'piano', see: ['contra-evans', 'contra-alfil', 'contra-vienesa', 'berlinesa'], name: 'Giuoco Piano', nameEn: 'Giuoco Piano', eco: 'C53', color: 'black', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5', alias: ['italiana', 'italian', 'contra la italiana', 'against the italian', 'pianissimo', 'c50', 'c54'] },
  { id: 'berlinesa', see: ['doscaballos', 'contra-vienesa', 'contra-alfil', 'contra-escoces'], name: 'Española: Berlinesa', nameEn: 'Ruy Lopez: Berlin', eco: 'C65', color: 'black', start: 'e4 e5 Nf3 Nc6 Bb5 Nf6', alias: ['berlin', 'muro de berlin', 'berlin wall', 'espanola', 'ruy lopez', 'spanish', 'contra la espanola', 'against the ruy lopez', 'c66', 'c67'] },
  { id: 'kan', see: ['antisiciliana', 'contra-morra'], name: 'Siciliana Kan', nameEn: 'Sicilian Kan', eco: 'B41', color: 'black', start: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6', alias: ['siciliana', 'sicilian', 'paulsen', 'erizo', 'hedgehog', 'contra e4', 'against e4', 'siciliana abierta', 'open sicilian', 'cerrada', 'closed sicilian', 'b23', 'b40', 'b42', 'b43'] },
  { id: 'taimanov', see: ['antisiciliana', 'contra-morra'], name: 'Siciliana Taimanov', nameEn: 'Sicilian Taimanov', eco: 'B46', color: 'black', start: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6', alias: ['siciliana', 'sicilian', 'paulsen', 'contra e4', 'against e4', 'siciliana abierta', 'open sicilian', 'cerrada', 'closed sicilian', 'b23', 'b40', 'b44', 'b45', 'b47', 'b48', 'b49'] },
  { id: 'dragon', see: ['antisiciliana', 'contra-morra'], name: 'Siciliana Dragón', nameEn: 'Sicilian Dragon', eco: 'B70', color: 'black', start: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', alias: ['siciliana', 'sicilian', 'contra e4', 'against e4', 'siciliana abierta', 'open sicilian', 'cerrada', 'closed sicilian', 'b23', 'b50', 'yugoslavo', 'yugoslav', 'fianchetto', 'levenfish', 'b71', 'b72', 'b73', 'b74', 'b75', 'b76', 'b77', 'b78', 'b79'] },
  { id: 'najdorf', see: ['antisiciliana', 'contra-morra'], name: 'Siciliana Najdorf', nameEn: 'Sicilian Najdorf', eco: 'B90', color: 'black', start: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', alias: ['siciliana', 'sicilian', 'contra e4', 'against e4', 'siciliana abierta', 'open sicilian', 'cerrada', 'closed sicilian', 'b23', 'b50', 'ataque ingles', 'english attack', 'b91', 'b92', 'b93', 'b94', 'b95', 'b96', 'b97', 'b98', 'b99'] },
  { id: 'caro', see: ['contra-alien'], name: 'Caro-Kann', nameEn: 'Caro-Kann Defense', eco: 'B10', color: 'black', start: 'e4 c6', alias: ['caro kann', 'contra e4', 'against e4', 'avance', 'advance', 'panov', 'fantasia', 'b11', 'b12', 'b13', 'b14', 'b18', 'b19'] },
  { id: 'escandinava', see: ['caro'], name: 'Escandinava', nameEn: 'Scandinavian Defense', eco: 'B01', color: 'black', start: 'e4 d5', alias: ['scandinavian', 'escandinavo', 'center counter', 'central', 'contra e4', 'against e4', 'tennison', 'blackmar'] },
  // Con 1.d4 se llega por varios caminos: `starts` son los otros.
  {
    id: 'londres', name: 'Sistema Londres', nameEn: 'London System', eco: 'D02', color: 'white', start: 'd4 d5 Nf3 Nf6 Bf4',
    starts: ['d4 d5 Nf3 Nc6 Bf4', 'd4 d5 Nf3 e6 Bf4', 'd4 d5 Nf3 Bf5 Bf4', 'd4 d5 Nf3 c6 Bf4', 'd4 Nf6 Nf3 g6 Bf4', 'd4 Nf6 Nf3 e6 Bf4', 'd4 Nf6 Nf3 d6 Bf4'],
    alias: ['london', 'peon de dama', 'queen pawn', 'af4', 'bf4', 'd00', 'a45', 'a46', 'a48'],
  },
  {
    id: 'qgd', name: 'Gambito de Dama Rehusado', nameEn: 'Queen’s Gambit Declined', eco: 'D30', color: 'black', start: 'd4 d5 c4 e6', starts: ['d4 d5 Nf3 Nf6 c4 e6'],
    alias: ['gambito de dama', 'queens gambit', 'queen\'s gambit', 'qgd', 'contra d4', 'against d4', 'catalana', 'catalan', 'contra el londres', 'against the london', 'colle', 'd06', 'd31', 'd35', 'd37', 'd53', 'd55', 'e01'],
  },
  {
    id: 'cambio', see: ['londres', 'catalana'], name: 'Gambito de Dama: Cambio', nameEn: 'Queen’s Gambit: Exchange', eco: 'D35', color: 'white', start: 'd4 d5 c4 e6 Nc3', starts: ['d4 d5 c4 c6 cxd5'],
    alias: ['variante del cambio', 'queens gambit', 'exchange variation', 'carlsbad', 'ataque de minorias', 'minority attack', 'd4 c4', 'con d4', 'd31', 'd36'],
  },
  {
    id: 'catalana', see: ['cambio', 'londres'], name: 'Catalana', nameEn: 'Catalan', eco: 'E01', color: 'white', start: 'd4 Nf6 c4 e6 g3', starts: ['d4 d5 c4 e6 Nf3 Nf6 g3'],
    alias: ['apertura catalana', 'catalan opening', 'con d4', 'd4 c4 g3', 'e00', 'e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09'],
  },
  {
    id: 'eslava', see: ['qgd'], name: 'Eslava', nameEn: 'Slav Defense', eco: 'D10', color: 'black', start: 'd4 d5 c4 c6', starts: ['d4 d5 Nf3 Nf6 c4 c6'],
    alias: ['slav', 'contra d4', 'against d4', 'contra el londres', 'against the london', 'colle', 'd11', 'd12', 'd13', 'd14', 'd15', 'd16', 'd17', 'd18', 'd19'],
  },
  { id: 'nimzo', see: ['indiadama', 'qgd'], name: 'Nimzoindia', nameEn: 'Nimzo-Indian Defense', eco: 'E20', color: 'black', start: 'd4 Nf6 c4 e6 Nc3 Bb4', alias: ['nimzo', 'nimzo india', 'nimzowitsch', 'india', 'indian', 'contra d4', 'against d4', 'bogoindia', 'bogo-indian', 'e11', 'e21', 'e30', 'e32', 'e40', 'e41', 'e46', 'e48'] },
  { id: 'indiadama', see: ['nimzo', 'qgd'], name: 'India de Dama', nameEn: 'Queen’s Indian Defense', eco: 'E12', color: 'black', start: 'd4 Nf6 c4 e6 Nf3 b6', alias: ['india', 'indian', 'queens indian', 'queen\'s indian', 'contra d4', 'against d4', 'petrosian', 'a46', 'a47', 'e13', 'e14', 'e15', 'e16', 'e17', 'e18', 'e19'] },
  {
    id: 'indiarey', see: ['qgd'], name: 'India de Rey', nameEn: 'King’s Indian Defense', eco: 'E60', color: 'black', start: 'd4 Nf6 c4 g6 Nc3 Bg7', starts: ['d4 Nf6 c4 g6 Nf3 Bg7'],
    alias: ['kings indian', 'king\'s indian', 'india del rey', 'kid', 'contra d4', 'against d4', 'contra el londres', 'against the london', 'mar del plata', 'samisch', 'saemisch', 'cuatro peones', 'four pawns', 'averbakh', 'petrosian', 'bayoneta', 'bayonet', 'fianchetto', 'torre', 'trompowsky', 'e61', 'e62', 'e67', 'e70', 'e73', 'e76', 'e80', 'e81', 'e90', 'e91', 'e92', 'e94', 'e97', 'e98', 'e99'],
  },
  {
    id: 'grunfeld', see: ['indiarey'], name: 'Grünfeld', nameEn: 'Grünfeld Defense', eco: 'D80', color: 'black', start: 'd4 Nf6 c4 g6 Nc3 d5', starts: ['d4 Nf6 c4 g6 Nf3 Bg7 Nc3 d5'],
    alias: ['gruenfeld', 'grunfeld defence', 'contra d4', 'against d4', 'contra el londres', 'against the london', 'variante del cambio', 'exchange', 'db3', 'qb3', 'd70', 'd76', 'd78', 'd79', 'd81', 'd82', 'd85', 'd86', 'd87', 'd90', 'd91', 'd92', 'd93', 'd94', 'd96', 'd97'],
  },
  // No se eligen: te las juegan cuando contestas 1.e4 con 1…e5.
  { id: 'contra-alfil', met: true, see: ['contra-vienesa', 'doscaballos'], name: 'Contra la apertura del Alfil', nameEn: 'Against the Bishop’s Opening', eco: 'C24', color: 'black', start: 'e4 e5 Bc4', alias: ['ac4', 'bc4', 'bishops opening', 'bishop\'s opening', 'c23'] },
  { id: 'contra-vienesa', met: true, see: ['contra-viena', 'contra-alfil', 'doscaballos'], name: 'Contra la Vienesa', nameEn: 'Against the Vienna Game', eco: 'C26', color: 'black', start: 'e4 e5 Nc3', alias: ['cc3', 'nc3', 'apertura viena', 'cuatro caballos', 'four knights', 'c25', 'c27', 'c47', 'c48', 'c49'] },
  // Con la Siciliana, lo que te encuentras cuando el rival no entra en la abierta. Vale para las cuatro del curso.
  {
    id: 'antisiciliana', met: true, see: ['contra-morra'], name: 'Contra las antisicilianas', nameEn: 'Against the Anti-Sicilians', eco: 'B20', color: 'black', start: 'e4 c5 Bc4',
    starts: ['e4 c5 c3', 'e4 c5 d4 cxd4 Qxd4', 'e4 c5 d4 cxd4 Bc4', 'e4 c5 d4 cxd4 e5', 'e4 c5 f4', 'e4 c5 d3', 'e4 c5 c4', 'e4 c5 b4', 'e4 c5 e5', 'e4 c5 Qf3', 'e4 c5 a3', 'e4 c5 Qh5', 'e4 c5 b3', 'e4 c5 g3', 'e4 c5 Bb5'],
    alias: ['siciliana', 'sicilian', 'anti-siciliana', 'anti-sicilian', 'alapin', 'grand prix', 'ataque del ala', 'wing', 'b21', 'b22'],
  },
  // Defensas: el mismo gambito desde el otro lado.
  { id: 'contra-danes', against: 'danes', name: 'Contra el gambito danés', nameEn: 'Against the Danish Gambit', eco: 'C21', color: 'black', start: 'e4 e5 d4 exd4 c3', alias: ['danesa', 'danish', 'defensa', 'defence', 'gambito nordico', 'nordic'] },
  { id: 'contra-morra', against: 'morra', name: 'Contra el Smith-Morra', nameEn: 'Against the Smith-Morra', eco: 'B21', color: 'black', start: 'e4 c5 d4 cxd4 c3', alias: ['gambito', 'gambit', 'defensa', 'defence', 'siciliana', 'sicilian'] },
  { id: 'contra-alien', against: 'alien', name: 'Contra el Alien Gambit', nameEn: 'Against the Alien Gambit', eco: 'B15', color: 'black', start: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5', alias: ['gambito alien', 'alienigena', 'defensa', 'defence', 'caro-kann', 'caro kann'], see: ['caro'] },
  { id: 'contra-stafford', against: 'stafford', name: 'Contra el Stafford', nameEn: 'Against the Stafford', eco: 'C42', color: 'white', start: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', alias: ['gambito', 'gambit', 'staford', 'defensa', 'defence', 'petrov', 'petroff', 'rusa', 'russian'] },
  { id: 'contra-evans', against: 'evans', name: 'Contra el gambito Evans', nameEn: 'Against the Evans Gambit', eco: 'C52', color: 'black', start: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', alias: ['defensa', 'defence', 'italiana', 'italian', 'giuoco piano', 'c51'] },
  { id: 'contra-escoces', against: 'escoces', name: 'Contra el gambito escocés', nameEn: 'Against the Scotch Gambit', eco: 'C44', color: 'black', start: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', alias: ['defensa', 'defence', 'escocesa', 'scotch', 'dos caballos', 'two knights', 'c56'] },
  { id: 'contra-rey', against: 'rey', name: 'Contra el gambito de Rey', nameEn: 'Against the King’s Gambit', eco: 'C36', color: 'black', start: 'e4 e5 f4', alias: ['gambito del rey', 'kings gambit', 'king\'s gambit', 'defensa', 'defence', 'moderna', 'c33', 'c34'] },
  { id: 'contra-viena', name: 'Contra el gambito Viena', nameEn: 'Against the Vienna Gambit', eco: 'C29', color: 'black', start: 'e4 e5 Nc3 Nf6 f4', against: 'viena', see: ['contra-vienesa'], alias: ['apertura viena', 'vienesa', 'vienna game', 'defensa', 'defence', 'c25', 'c26', 'c27', 'c28'] },
  // Tampoco esta: es lo que te juegan contra 1.d4 y 2.c4.
  { id: 'contra-nimzo', met: true, see: ['nimzo'], name: 'Contra la Nimzoindia', nameEn: 'Against the Nimzo-Indian', eco: 'E40', color: 'white', start: 'd4 Nf6 c4 e6 Nc3 Bb4', alias: ['nimzo', 'rubinstein', 'contra la nimzo', 'against the nimzo', 'e41', 'e43', 'e46', 'e47', 'e48', 'e49', 'e53', 'e54', 'e59'] },
]

/** Guía de defensa de un gambito, si la hay. */
export const defenceOf = (id: string): GuideEntry | undefined => GUIDES.find((g) => g.against === id)

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/** Guías que casan con lo escrito en el buscador (nombre en los dos idiomas, otras formas o código ECO). La que se llama justo así, primero; luego, las que lo llevan en el nombre. */
export function findGuides(query: string, list: GuideEntry[] = GUIDES): GuideEntry[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const plain = (s: string) => norm(s).replace(/[-\s]+/g, ' ')
  // «siciliana» o «kan»: antes las que lo llevan en el nombre como palabra que las que solo lo contienen («Caro-Kann»)
  const named = (g: GuideEntry) => Number(!g.against && !g.met && [g.name, g.nameEn].some((n) => ` ${plain(n).replace(/:/g, '')} `.includes(` ${plain(query).trim()} `)))
  const exact = (g: GuideEntry) => Number([g.name, g.nameEn].some((n) => [n, n.split(': ')[1] ?? n].some((x) => plain(x) === plain(query)))) // «Española: Berlinesa» también es «Berlinesa»
  return list
    .filter((g) => {
      const hay = norm([g.name, g.nameEn, g.eco, ...g.alias].join(' '))
      return words.every((w) => hay.includes(w))
    })
    .sort((a, b) => exact(b) - exact(a) || named(b) - named(a))
}

/** Guías que explican a fondo parte de un repertorio del curso: las de su color cuyo comienzo sale en alguna línea. */
export const guidesInside = (color: GuideEntry['color'], lines: { san: string }[]): GuideEntry[] =>
  GUIDES.filter((g) => !g.against && g.color === color && lines.some((l) => !startsOf(g).includes(l.san) && inOpening(g, l.san)))

/** Lo que también te pueden jugar si contestas así: guías de tu color que se desvían un turno antes («1.e4 e5» y ahora 2.Ac4). */
export const guidesMet = (color: GuideEntry['color'], lines: { san: string }[]): GuideEntry[] =>
  GUIDES.filter((g) => g.met && g.color === color && lines.some((l) => l.san.startsWith(g.start.slice(0, g.start.lastIndexOf(' ') + 1))))

/** Guías que se enseñan al final de otra. */
export const guidesAfter = (id: string): GuideEntry[] => GUIDES.find((g) => g.id === id)?.see?.flatMap((x) => GUIDES.find((g) => g.id === x) ?? []) ?? []

export const GUIDE_REP = 'g:'
/** Final del `repId` de una trampa: «g:alien/t». Es de la guía, pero no una de sus líneas: ahí no se juega lo mejor. */
export const TRAP_REP = '/t'
export const isTrapRep = (repId: string | undefined) => !!repId?.startsWith(GUIDE_REP) && repId.endsWith(TRAP_REP)
/** Guía de la que viene una línea del repertorio, si viene de una (`repId`). */
export const guideOfRep = (repId: string | undefined): GuideEntry | undefined =>
  repId?.startsWith(GUIDE_REP) ? GUIDES.find((g) => g.id === (isTrapRep(repId) ? repId.slice(GUIDE_REP.length, -TRAP_REP.length) : repId.slice(GUIDE_REP.length))) : undefined
