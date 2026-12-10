import type { Color } from '../lib/chess.ts'

/**
 * Opciones de repertorio por nivel (docs/curriculum.md § Repertorios). El usuario elige una por casilla;
 * cambia qué apertura estudia, no el resto del temario. Jugadas en SAN inglesa (test de legalidad).
 */

export type RepSlot = 'white' | 'vsE4' | 'vsD4'
export const SLOT_NAMES: Record<RepSlot, string> = { white: 'Con blancas', vsE4: 'Contra 1.e4', vsD4: 'Contra 1.d4' }
export const SLOT_COLOR: Record<RepSlot, Color> = { white: 'white', vsE4: 'black', vsD4: 'black' }

export interface RepOption {
  id: string
  level: number
  slot: RepSlot
  name: string
  eco: string
  san: string
  idea: string
}

const ITALIANA = 'e4 e5 Nf3 Nc6 Bc4 Bc5'
const DOS_CABALLOS = 'e4 e5 Nf3 Nc6 Bc4 Nf6'
const PIANISSIMO = 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3'
const QGD = 'd4 d5 c4 e6 Nc3 Nf6'
const CARO = 'e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7'
const ESPANOLA = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3'
const NIMZO = 'd4 Nf6 c4 e6 Nc3 Bb4'

export const REPERTOIRES: RepOption[] = [
  { id: 'n1-w-italiana', level: 1, slot: 'white', name: 'Italiana (Giuoco Piano)', eco: 'C50', san: ITALIANA, idea: 'Centro, desarrollo rápido y enroque; c3 y d4 cuando esté preparado.' },
  { id: 'n1-w-escocesa', level: 1, slot: 'white', name: 'Escocesa', eco: 'C45', san: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4', idea: 'Abre el centro pronto; pocas variantes.' },
  { id: 'n1-e4-doscaballos', level: 1, slot: 'vsE4', name: '1…e5: Dos Caballos', eco: 'C55', san: DOS_CABALLOS, idea: 'Contraataque a e4; conoce el Fried Liver.' },
  { id: 'n1-e4-piano', level: 1, slot: 'vsE4', name: '1…e5: Giuoco Piano', eco: 'C50', san: ITALIANA, idea: 'Desarrollo simétrico y sólido.' },
  { id: 'n1-d4-qgd', level: 1, slot: 'vsD4', name: 'Gambito de Dama Rehusado', eco: 'D30', san: 'd4 d5 c4 e6', idea: 'Centro clásico con …d5 y …e6.' },

  { id: 'n2-w-pianissimo', level: 2, slot: 'white', name: 'Italiana: Giuoco Pianissimo', eco: 'C50', san: PIANISSIMO, idea: 'c3, d4 lento, h3, Re1 y la maniobra Cbd2–f1–g3.' },
  { id: 'n2-w-londres', level: 2, slot: 'white', name: 'Sistema Londres', eco: 'D02', san: 'd4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 Nbd2 e6 c3', idea: 'Esquema fijo e3/c3/Ad3 y salto a e5; vigila …c5 y …Db6.' },
  { id: 'n2-e4-doscaballos', level: 2, slot: 'vsE4', name: '1…e5: Dos Caballos', eco: 'C55', san: DOS_CABALLOS, idea: 'Mantén 1…e5 con juego activo.' },
  { id: 'n2-e4-escandinava', level: 2, slot: 'vsE4', name: 'Escandinava', eco: 'B01', san: 'e4 d5 exd5 Qxd5 Nc3 Qa5', idea: 'Poca teoría; …c6, …Af5 y …e6 preparan la Caro-Kann.' },
  { id: 'n2-d4-qgd', level: 2, slot: 'vsD4', name: 'Gambito de Dama Rehusado', eco: 'D31', san: QGD, idea: '…Ae7, …O-O y …Cbd7; esquema ortodoxo.' },

  { id: 'n3-w-pianissimo', level: 3, slot: 'white', name: 'Italiana: Giuoco Pianissimo', eco: 'C50', san: PIANISSIMO, idea: 'Elige entre d4 y el ataque en el flanco de rey (Cf1–g3, Ag5).' },
  { id: 'n3-w-qgd-cambio', level: 3, slot: 'white', name: 'Gambito de Dama: variante del Cambio', eco: 'D35', san: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5', idea: 'Estructura Carlsbad y ataque de minorías.' },
  { id: 'n3-e4-caro', level: 3, slot: 'vsE4', name: 'Caro-Kann Clásica', eco: 'B19', san: CARO, idea: 'Rupturas …c5/…e5 y alfil activo en f5.' },
  { id: 'n3-e4-doscaballos', level: 3, slot: 'vsE4', name: '1…e5: Dos Caballos', eco: 'C55', san: DOS_CABALLOS, idea: 'Continuidad con el nivel 2.' },
  { id: 'n3-d4-eslava', level: 3, slot: 'vsD4', name: 'Eslava', eco: 'D11', san: 'd4 d5 c4 c6 Nf3 Nf6', idea: 'Como la Caro-Kann contra 1.d4: alfil de c8 fuera.' },
  { id: 'n3-d4-qgd', level: 3, slot: 'vsD4', name: 'Gambito de Dama Rehusado', eco: 'D31', san: QGD, idea: 'Mantén el esquema del nivel 2.' },

  { id: 'n4-w-espanola', level: 4, slot: 'white', name: 'Española cerrada', eco: 'C84', san: ESPANOLA, idea: 'Cbd2–f1–g3, d4 y juego en los dos flancos.' },
  { id: 'n4-w-nimzo', level: 4, slot: 'white', name: '1.d4 contra la Nimzoindia (Rubinstein)', eco: 'E41', san: 'd4 Nf6 c4 e6 Nc3 Bb4 e3', idea: 'Centro flexible y pareja de alfiles.' },
  { id: 'n4-e4-taimanov', level: 4, slot: 'vsE4', name: 'Siciliana Taimanov', eco: 'B46', san: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 a6', idea: 'Estructura flexible con …a6 y …Dc7.' },
  { id: 'n4-e4-kan', level: 4, slot: 'vsE4', name: 'Siciliana Kan', eco: 'B41', san: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6', idea: 'Erizo y ruptura …d5 o …b5.' },
  { id: 'n4-e4-caro', level: 4, slot: 'vsE4', name: 'Caro-Kann Clásica', eco: 'B19', san: CARO, idea: 'Continuidad con el nivel 3.' },
  { id: 'n4-d4-nimzo', level: 4, slot: 'vsD4', name: 'Nimzoindia', eco: 'E20', san: NIMZO, idea: 'Clava el caballo y lucha por e4.' },
  { id: 'n4-d4-indiadama', level: 4, slot: 'vsD4', name: 'India de Dama', eco: 'E12', san: 'd4 Nf6 c4 e6 Nf3 b6', idea: 'Control de e4 con el fianchetto de dama.' },

  { id: 'n5-w-espanola', level: 5, slot: 'white', name: 'Española cerrada', eco: 'C84', san: ESPANOLA, idea: 'Teoría completa, incluido el Marshall.' },
  { id: 'n5-w-catalana', level: 5, slot: 'white', name: 'Catalana', eco: 'E00', san: 'd4 Nf6 c4 e6 g3', idea: 'Presión a largo plazo en la gran diagonal.' },
  { id: 'n5-e4-najdorf', level: 5, slot: 'vsE4', name: 'Siciliana Najdorf', eco: 'B90', san: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', idea: 'Ataque Inglés y 6.Ag5: teoría afilada.' },
  { id: 'n5-e4-dragon', level: 5, slot: 'vsE4', name: 'Siciliana Dragón', eco: 'B70', san: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', idea: 'Alfil en g7 y ataque en el flanco de dama.' },
  { id: 'n5-e4-berlinesa', level: 5, slot: 'vsE4', name: 'Española: Berlinesa', eco: 'C65', san: 'e4 e5 Nf3 Nc6 Bb5 Nf6', idea: 'Muy sólida; finales berlineses.' },
  { id: 'n5-d4-indiarey', level: 5, slot: 'vsD4', name: 'India de Rey', eco: 'E92', san: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', idea: 'Cierra el centro y ataca en el flanco de rey.' },
  { id: 'n5-d4-grunfeld', level: 5, slot: 'vsD4', name: 'Grünfeld', eco: 'D80', san: 'd4 Nf6 c4 g6 Nc3 d5', idea: 'Deja el centro al blanco para atacarlo.' },
]

export function optionsFor(level: number, slot: RepSlot): RepOption[] {
  return REPERTOIRES.filter((o) => o.level === level && o.slot === slot)
}
