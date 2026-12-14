import { getLang } from '../i18n/index.ts'

/** Letras de pieza de la notación algebraica (SAN) por idioma. chess.js y los datos usan las inglesas. */
export type PieceLetter = 'N' | 'B' | 'R' | 'Q' | 'K'

export const PIECE_LETTERS: Record<string, Record<PieceLetter, string>> = {
  en: { N: 'N', B: 'B', R: 'R', Q: 'Q', K: 'K' },
  es: { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' },
  // Listas para cuando lleguen más idiomas (Fase 6e).
  fr: { N: 'C', B: 'F', R: 'T', Q: 'D', K: 'R' },
  de: { N: 'S', B: 'L', R: 'T', Q: 'D', K: 'K' },
  it: { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' },
  pt: { N: 'C', B: 'B', R: 'T', Q: 'D', K: 'R' },
}

const letters = (lang: string) => PIECE_LETTERS[lang] ?? PIECE_LETTERS.en

/** SAN inglesa → SAN con las letras del idioma (`Nf3` → «Cf3» en español). */
export function localSan(san: string, lang: string = getLang()): string {
  if (lang === 'en') return san
  const map = letters(lang)
  return san.replace(/[NBRQK]/g, (c) => map[c as PieceLetter])
}

/** Letra de pieza en el idioma → letra inglesa, en el orden en que hay que probarlas (el idioma primero). */
export function inputLetters(lang: string = getLang()): Record<string, string>[] {
  const own = Object.fromEntries(Object.entries(letters(lang)).map(([en, l]) => [l, en]))
  const es = Object.fromEntries(Object.entries(PIECE_LETTERS.es).map(([en, l]) => [l, en]))
  const en = Object.fromEntries(Object.keys(PIECE_LETTERS.en).map((l) => [l, l]))
  return [own, es, en]
}
