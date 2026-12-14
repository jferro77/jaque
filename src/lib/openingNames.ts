/**
 * Nombres de aperturas en español a partir de los nombres en inglés de Lichess
 * («Sicilian Defense: Najdorf Variation») y de Chess.com («Kings Indian Defense Samisch Normal Defense»).
 *
 * Las familias más conocidas tienen su nombre español fijo; el resto se traduce por piezas:
 * «<Nombre> Variation» → «Variante <Nombre>», adjetivos concordados (Classical → Clásica/Clásico)
 * y las jugadas sueltas con letras españolas. Lo que no se sabe traducir (apellidos) se deja igual.
 */

import { getLang } from '../i18n/index.ts'
import { localSan } from './notation.ts'

/** Familias con nombre propio en español (clave sin apóstrofos, en minúsculas). */
const FAMILIES: [string, string][] = [
  ['Sicilian Defense', 'Defensa Siciliana'],
  ['Ruy Lopez', 'Apertura Española'],
  ['Spanish Game', 'Apertura Española'],
  ['French Defense', 'Defensa Francesa'],
  ["Queen's Gambit Declined", 'Gambito de Dama Rehusado'],
  ["Queen's Gambit Accepted", 'Gambito de Dama Aceptado'],
  ["Queen's Gambit", 'Gambito de Dama'],
  ['Italian Game', 'Apertura Italiana'],
  ['English Opening', 'Apertura Inglesa'],
  ["King's Gambit Accepted", 'Gambito de Rey Aceptado'],
  ["King's Gambit Declined", 'Gambito de Rey Rehusado'],
  ["King's Gambit", 'Gambito de Rey'],
  ["King's Indian Defense", 'Defensa India de Rey'],
  ["King's Indian Attack", 'Ataque Indio de Rey'],
  ['Caro-Kann Defense', 'Defensa Caro-Kann'],
  ['Nimzo-Indian Defense', 'Defensa Nimzoindia'],
  ["Queen's Pawn Game", 'Apertura de Peón de Dama'],
  ["Queen's Pawn Opening", 'Apertura de Peón de Dama'],
  ["Queen's Pawn", 'Peón de Dama'],
  ["King's Pawn Game", 'Apertura de Peón de Rey'],
  ["King's Pawn Opening", 'Apertura de Peón de Rey'],
  ["King's Knight Opening", 'Apertura del Caballo de Rey'],
  ['Semi-Slav Defense', 'Defensa Semieslava'],
  ['Slav Defense', 'Defensa Eslava'],
  ['Dutch Defense', 'Defensa Holandesa'],
  ['Benoni Defense', 'Defensa Benoni'],
  ['Grünfeld Defense', 'Defensa Grünfeld'],
  ['Gruenfeld Defense', 'Defensa Grünfeld'],
  ['Neo-Grünfeld Defense', 'Defensa Neo-Grünfeld'],
  ["Queen's Indian Defense", 'Defensa India de Dama'],
  ["Queen's Indian Accelerated", 'India de Dama Acelerada'],
  ['Pseudo Queen\'s Indian Defense', 'Defensa Pseudo India de Dama'],
  ['Bogo-Indian Defense', 'Defensa Bogoindia'],
  ['Old Indian Defense', 'Defensa India Antigua'],
  ['East Indian Defense', 'Defensa India del Este'],
  ['Indian Defense', 'Defensa India'],
  ['Indian Game', 'Defensa India'],
  ['Alekhine Defense', 'Defensa Alekhine'],
  ['Scotch Game', 'Apertura Escocesa'],
  ['Scotch Gambit', 'Gambito Escocés'],
  ["Petrov's Defense", 'Defensa Petrov'],
  ['Petrovs Defense', 'Defensa Petrov'],
  ['Russian Game', 'Defensa Petrov'],
  ['Four Knights Game', 'Apertura de los Cuatro Caballos'],
  ['Three Knights Opening', 'Apertura de los Tres Caballos'],
  ['Two Knights Defense', 'Defensa de los Dos Caballos'],
  ['Zukertort Opening', 'Apertura Zukertort'],
  ['Scandinavian Defense', 'Defensa Escandinava'],
  ['Center Counter Defense', 'Defensa Escandinava'],
  ['Philidor Defense', 'Defensa Philidor'],
  ['Réti Opening', 'Apertura Réti'],
  ['Reti Opening', 'Apertura Réti'],
  ['Nimzowitsch Defense', 'Defensa Nimzowitsch'],
  ["Bishop's Opening", 'Apertura de Alfil'],
  ['Vienna Game', 'Partida Vienesa'],
  ['Vienna Gambit', 'Gambito Vienés'],
  ['Modern Defense', 'Defensa Moderna'],
  ['Pirc Defense', 'Defensa Pirc'],
  ['Catalan Opening', 'Apertura Catalana'],
  ['Bird Opening', 'Apertura Bird'],
  ['Tarrasch Defense', 'Defensa Tarrasch'],
  ['Polish Opening', 'Apertura Polaca'],
  ['Polish Defense', 'Defensa Polaca'],
  ['Blackmar-Diemer Gambit Accepted', 'Gambito Blackmar-Diemer Aceptado'],
  ['Blackmar-Diemer Gambit Declined', 'Gambito Blackmar-Diemer Rehusado'],
  ['Blackmar-Diemer Gambit', 'Gambito Blackmar-Diemer'],
  ['Grob Opening', 'Apertura Grob'],
  ['Hungarian Opening', 'Apertura Húngara'],
  ['Center Game Accepted', 'Apertura del Centro Aceptada'],
  ['Center Game', 'Apertura del Centro'],
  ['Latvian Gambit Accepted', 'Gambito Letón Aceptado'],
  ['Latvian Gambit', 'Gambito Letón'],
  ['Ponziani Opening', 'Apertura Ponziani'],
  ['Trompowsky Attack', 'Ataque Trompowsky'],
  ['Benko Gambit Accepted', 'Gambito Benko Aceptado'],
  ['Benko Gambit Declined', 'Gambito Benko Rehusado'],
  ['Benko Gambit', 'Gambito Benko'],
  ['Englund Gambit Declined', 'Gambito Englund Rehusado'],
  ['Englund Gambit', 'Gambito Englund'],
  ['Owen Defense', 'Defensa Owen'],
  ['English Defense', 'Defensa Inglesa'],
  ['Torre Attack', 'Ataque Torre'],
  ['Danish Gambit Accepted', 'Gambito Danés Aceptado'],
  ['Danish Gambit Declined', 'Gambito Danés Rehusado'],
  ['Danish Gambit', 'Gambito Danés'],
  ['London System', 'Sistema Londres'],
  ['Colle System', 'Sistema Colle'],
  ['Elephant Gambit', 'Gambito Elefante'],
  ['Budapest Defense', 'Gambito Budapest'],
  ['Portuguese Opening', 'Apertura Portuguesa'],
  ['Mexican Defense', 'Defensa Mexicana'],
  ['Australian Defense', 'Defensa Australiana'],
  ['Czech Defense', 'Defensa Checa'],
  ['Irish Gambit', 'Gambito Irlandés'],
  ['Basque Opening', 'Apertura Vasca'],
  ['Valencia Opening', 'Apertura Valencia'],
  ['Saragossa Opening', 'Apertura Zaragoza'],
  ['Hippopotamus Defense', 'Defensa Hipopótamo'],
  ['Kangaroo Defense', 'Defensa Canguro'],
  ['Rat Defense', 'Defensa Rata'],
  ['Lion Defense', 'Defensa León'],
  ['Elephant Defense', 'Defensa Elefante'],
  ['Vulture Defense', 'Defensa Buitre'],
  ['Pterodactyl Defense', 'Defensa Pterodáctilo'],
  ['Blumenfeld Countergambit Accepted', 'Contragambito Blumenfeld Aceptado'],
  ['Blumenfeld Countergambit', 'Contragambito Blumenfeld'],
  ['Slav Indian', 'India Eslava'],
  ['English Orangutan', 'Orangután Inglés'],
]

const key = (s: string) => s.replace(/['’]/g, '').toLowerCase()
const FAMILY_KEYS = FAMILIES.map(([en, es]) => [key(en), es] as const).sort((a, b) => b[0].length - a[0].length)

/** Palabras que cierran un trozo del nombre: [español, género]. */
const HEADS: Record<string, [string, 'm' | 'f']> = {
  variation: ['Variante', 'f'],
  defense: ['Defensa', 'f'],
  defence: ['Defensa', 'f'],
  attack: ['Ataque', 'm'],
  gambit: ['Gambito', 'm'],
  countergambit: ['Contragambito', 'm'],
  counterattack: ['Contraataque', 'm'],
  system: ['Sistema', 'm'],
  line: ['Línea', 'f'],
  opening: ['Apertura', 'f'],
  game: ['Partida', 'f'],
  formation: ['Formación', 'f'],
  setup: ['Formación', 'f'],
  trap: ['Trampa', 'f'],
  invitation: ['Invitación', 'f'],
}

/** Adjetivos concordados: [masculino, femenino]. */
const ADJ: Record<string, [string, string]> = {
  classical: ['Clásico', 'Clásica'],
  modern: ['Moderno', 'Moderna'],
  closed: ['Cerrado', 'Cerrada'],
  open: ['Abierto', 'Abierta'],
  main: ['principal', 'principal'],
  normal: ['Normal', 'Normal'],
  orthodox: ['Ortodoxo', 'Ortodoxa'],
  accepted: ['Aceptado', 'Aceptada'],
  declined: ['Rehusado', 'Rehusada'],
  symmetrical: ['Simétrico', 'Simétrica'],
  reversed: ['Invertido', 'Invertida'],
  accelerated: ['Acelerado', 'Acelerada'],
  hyperaccelerated: ['Hiperacelerado', 'Hiperacelerada'],
  deferred: ['Diferido', 'Diferida'],
  delayed: ['Retrasado', 'Retrasada'],
  'ultra-delayed': ['Muy retrasado', 'Muy retrasada'],
  quiet: ['Tranquilo', 'Tranquila'],
  slow: ['Lento', 'Lenta'],
  traditional: ['Tradicional', 'Tradicional'],
  positional: ['Posicional', 'Posicional'],
  central: ['Central', 'Central'],
  old: ['Antiguo', 'Antigua'],
  double: ['Doble', 'Doble'],
  poisoned: ['Envenenado', 'Envenenada'],
  english: ['Inglés', 'Inglesa'],
  spanish: ['Español', 'Española'],
  sicilian: ['Siciliano', 'Siciliana'],
  french: ['Francés', 'Francesa'],
  italian: ['Italiano', 'Italiana'],
  scotch: ['Escocés', 'Escocesa'],
  russian: ['Ruso', 'Rusa'],
  dutch: ['Holandés', 'Holandesa'],
  polish: ['Polaco', 'Polaca'],
  hungarian: ['Húngaro', 'Húngara'],
  portuguese: ['Portugués', 'Portuguesa'],
  czech: ['Checo', 'Checa'],
  austrian: ['Austriaco', 'Austriaca'],
  scandinavian: ['Escandinavo', 'Escandinava'],
  yugoslav: ['Yugoslavo', 'Yugoslava'],
  indian: ['Indio', 'India'],
  slav: ['Eslavo', 'Eslava'],
  'semi-slav': ['Semieslavo', 'Semieslava'],
  'anglo-indian': ['Angloindio', 'Angloindia'],
  'anglo-slav': ['Angloeslavo', 'Angloeslava'],
  'neo-catalan': ['Neocatalán', 'Neocatalana'],
  catalan: ['Catalán', 'Catalana'],
  wing: ['de Flanco', 'de Flanco'],
}

/** Expresiones de varias palabras (se buscan antes que las sueltas). */
const PHRASES: [string[], string][] = [
  [['two', 'knights'], 'de los Dos Caballos'],
  [['three', 'knights'], 'de los Tres Caballos'],
  [['four', 'knights'], 'de los Cuatro Caballos'],
  [['kings', 'indian'], 'India de Rey'],
  [['queens', 'indian'], 'India de Dama'],
  [['kings', 'pawn'], 'de Peón de Rey'],
  [['queens', 'pawn'], 'de Peón de Dama'],
  [['kings', 'knight'], 'del Caballo de Rey'],
  [['queens', 'knight'], 'del Caballo de Dama'],
  [['kings', 'bishop'], 'del Alfil de Rey'],
  [['queens', 'bishop'], 'del Alfil de Dama'],
  [['st.', 'petersburg'], 'San Petersburgo'],
  [['east', 'indian'], 'Indio del Este'],
  [['max', 'lange'], 'Max Lange'],
  [['giuoco', 'piano'], 'Giuoco Piano'],
  [['giuoco', 'pianissimo'], 'Giuoco Pianissimo'],
]

/** Palabras sueltas que van detrás del núcleo como complemento («del Cambio»). */
const COMPLEMENTS: Record<string, string> = {
  exchange: 'del Cambio',
  advance: 'del Avance',
  fianchetto: 'del Fianchetto',
  knight: 'del Caballo',
  bishop: 'del Alfil',
  bishops: 'del Alfil',
  queen: 'de Dama',
  queens: 'de Dama',
  king: 'de Rey',
  kings: 'de Rey',
  pawn: 'de Peón',
  pawns: 'de Peones',
  retreat: 'de Retirada',
  center: 'del Centro',
  vienna: 'Vienesa',
  london: 'Londres',
  leningrad: 'Leningrado',
  stonewall: 'Muro de Piedra',
  dragon: 'del Dragón',
  bind: 'de la Tenaza',
}

/** Palabras sueltas fuera de un trozo con núcleo («Accepted», «with»). */
const LOOSE: Record<string, string> = {
  with: 'con',
  accepted: 'aceptado',
  declined: 'rehusado',
  deferred: 'diferido',
  and: 'y',
  main: 'principal',
}

const isMove = (w: string) => /^(\d+\.+)?([NBRQK]?[a-h]?[1-8]?x?[a-h][1-8](=[NBRQ])?|O-O(-O)?)[+#]?$/.test(w)

function translateSegment(words: string[]): string {
  const last = words[words.length - 1]
  const head = last ? HEADS[key(last)] : undefined
  if (!head) {
    return words
      .map((w) => (isMove(w) ? localSan(w, 'es') : (LOOSE[key(w)] ?? ADJ[key(w)]?.[0] ?? w)))
      .join(' ')
  }
  const [noun, gender] = head
  const names: string[] = []
  const complements: string[] = []
  const adjectives: string[] = []
  const mods = words.slice(0, -1)
  for (let i = 0; i < mods.length; i++) {
    const phrase = PHRASES.find(([ws]) => ws.every((w, j) => key(mods[i + j] ?? '') === w))
    if (phrase) {
      complements.push(phrase[1])
      i += phrase[0].length - 1
      continue
    }
    const k = key(mods[i])
    if (k === 'main' && key(last) === 'line') {
      adjectives.push('principal')
      continue
    }
    if (ADJ[k]) adjectives.push(ADJ[k][gender === 'm' ? 0 : 1])
    else if (COMPLEMENTS[k]) complements.push(COMPLEMENTS[k])
    else if (isMove(mods[i])) names.push(localSan(mods[i], 'es'))
    else names.push(mods[i])
  }
  return [noun, ...names, ...complements, ...adjectives].join(' ')
}

/** Trocea una lista de palabras por los núcleos (Variation, Attack…) y traduce cada trozo. */
function translateWords(words: string[]): string[] {
  const out: string[] = []
  let cur: string[] = []
  for (const w of words) {
    cur.push(w)
    if (HEADS[key(w)]) {
      out.push(translateSegment(cur))
      cur = []
    }
  }
  if (cur.length) out.push(translateSegment(cur))
  return out
}

const cache = new Map<string, string>()

/** Nombre de apertura en español. Si no se reconoce nada, devuelve el original. */
export function openingNameEs(name: string | undefined | null): string {
  if (!name) return ''
  const hit = cache.get(name)
  if (hit !== undefined) return hit
  const trimmed = name.trim()
  const k = key(trimmed)
  let family: string | undefined
  let rest = trimmed
  const fam = FAMILY_KEYS.find(([en]) => k === en || k.startsWith(`${en}:`) || k.startsWith(`${en},`) || k.startsWith(`${en} `))
  if (fam) {
    family = fam[1]
    // Quita la familia del original respetando apóstrofos (la clave no los tiene).
    let n = 0
    let i = 0
    while (n < fam[0].length && i < trimmed.length) {
      if (!/['’]/.test(trimmed[i])) n++
      i++
    }
    rest = trimmed.slice(i).replace(/^[:,]?\s*/, '')
  }
  const parts = rest
    .split(/[:,]\s*/)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((p) => translateWords(p.split(/\s+/)))
  if (!family) {
    const [first, ...others] = parts
    family = first
    parts.splice(0, parts.length, ...others)
  }
  const out = parts.length ? `${family}: ${parts.join(', ')}` : (family ?? trimmed)
  cache.set(name, out)
  return out
}

/**
 * Nombre de apertura en el idioma de la interfaz: el dataset de Lichess ya está en inglés, así que en inglés se usa
 * tal cual; en español se traduce con `openingNameEs`.
 */
export function openingName(name: string | undefined | null, lang: string = getLang()): string {
  if (!name) return ''
  return lang === 'es' ? openingNameEs(name) : name.trim()
}
