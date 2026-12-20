import { inputLetters } from './notation.ts'
import { spokenMove } from './chess.ts'
import { getLang } from '../i18n/index.ts'

/**
 * NEW-012 Voz del entrenador: texto listo para la síntesis de voz. Las jugadas con pieza, captura o jaque
 * («Cxe5», «Dh5+», «O-O») se leen como palabras («caballo captura en e5»); las casillas sueltas se quedan como están.
 * Quita emojis y flechas, que la voz leería en voz alta.
 */
export function speakable(text: string, lang: string = getLang()): string {
  const [own] = inputLetters(lang)
  const pieces = Object.keys(own).join('')
  const san = new RegExp(`(?<![\\p{L}\\p{N}])(O-O-O|O-O|[${pieces}][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[${pieces}])?|[a-h][1-8]=[${pieces}])([+#]?)(?![\\p{L}\\p{N}])`, 'gu')
  const toEn = (s: string) => s.replace(new RegExp(`[${pieces}]`, 'g'), (c) => own[c] ?? c)
  return text
    .replace(/\p{Extended_Pictographic}️?/gu, '')
    .replace(/[→←↑↓]/g, ' ')
    .replace(/\{([^}]+)\}/g, '$1')
    .replace(san, (_m, mv: string, chk: string) => spokenMove(toEn(mv) + chk))
    .replace(/\s+/g, ' ')
    .trim()
}
