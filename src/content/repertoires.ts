import type { Color } from '../lib/chess.ts'
import type { RepOption, RepSlot } from '../lib/repertoire.ts'
import { t } from '../i18n/index.ts'

/**
 * Repertorios del curso por nivel (docs/curriculum.md § Repertorios), un fichero por opción en src/content/repertoires/.
 * El usuario elige una opción por casilla; cambia qué apertura estudia, no el resto del temario.
 * Cada opción trae su línea principal y las respuestas a las desviaciones habituales (SAN inglesa);
 * `npm run validate:content` comprueba legalidad, coherencia y cada jugada del alumno con Stockfish.
 */

export type { RepOption, RepSlot }
export const SLOT_NAMES: Record<RepSlot, string> = { white: t('Con blancas'), vsE4: t('Contra 1.e4'), vsD4: t('Contra 1.d4') }
export const SLOT_COLOR: Record<RepSlot, Color> = { white: 'white', vsE4: 'black', vsD4: 'black' }

/** Los datos van aparte (repertoireData.ts) para no cargarlos al abrir la app. */
export const loadRepertoires = () => import('./repertoireData.ts').then((m) => m.REPERTOIRES)
