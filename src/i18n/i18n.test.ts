import { afterEach, describe, expect, it } from 'vitest'
import en from './en'
import { detectLang, setLangForTests, t } from '.'
import { parseMoveInput, spokenMove } from '../lib/chess'
import { localSan } from '../lib/notation'
import { THEME_NAMES, THEME_NAMES_EN } from '../lib/puzzles'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

// Todo el código de la app como texto (sin tests, contenido ni el propio diccionario).
const SOURCES = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}', '!../i18n/en/**', '!../content/lessons*/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** Textos literales de `t('…')` y `tk('…')` (comillas simples, dobles o plantilla sin `${}`). */
function keys(src: string): string[] {
  const out: string[] = []
  const re = /\bt(?:k)?\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g
  for (const m of src.matchAll(re)) {
    if (m[1] === '`' && m[2].includes('${')) continue
    out.push(m[2].replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n'))
  }
  return out
}

const ALL = Object.entries(SOURCES).map(([file, src]) => ({ file: file.slice(3), src }))

describe('i18n', () => {
  afterEach(() => setLangForTests('es'))

  it('cada t("…") del código tiene traducción al inglés', () => {
    const missing = ALL.flatMap(({ file, src }) => keys(src).filter((k) => !(k in en)).map((k) => `${file}: ${k}`))
    expect(missing).toEqual([])
  })

  it('las traducciones conservan los {parámetros}', () => {
    const params = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
    const bad = Object.entries(en).filter(([es, tr]) => params(es).join() !== params(tr).join())
    expect(bad).toEqual([])
  })

  it('no quedan textos sueltos sin traducir entre etiquetas JSX', () => {
    const BRANDS = /^(Jaque|Lichess|Chess\.com|Stockfish|FSRS|Glicko-2|PGN|FEN|Elo|XP|OK|vs\.?|ms|MB|GB|s|h|min|N\d)$/
    const loose = ALL.filter(({ file }) => file.endsWith('.tsx')).flatMap(({ file, src }) =>
      [...src.matchAll(/>\s*([A-Za-zÁÉÍÓÚÑáéíóúñ¿¡][^<>{}=;()]*?)\s*</g)]
        .map((m) => m[1].trim())
        .filter((s) => /[a-záéíóúñ]{2}/i.test(s) && !BRANDS.test(s))
        // Código que parece texto: tipos genéricos (`Promise<…>`), comparaciones (`a.b < c`), `case 'x': return <…>`.
        .filter((s) => !/[|'"]|\breturn$|^Promise$|^[\w./]+\.\w+$/.test(s))
        .map((s) => `${file}: ${s}`),
    )
    expect(loose).toEqual([])
  })

  it('t() traduce, interpola y cae al español si falta', () => {
    setLangForTests('en', { 'Hola, {name}': 'Hi, {name}' })
    expect(t('Hola, {name}', { name: 'Ana' })).toBe('Hi, Ana')
    expect(t('Sin traducir')).toBe('Sin traducir')
    setLangForTests('es')
    expect(t('Hola, {name}', { name: 'Ana' })).toBe('Hola, Ana')
  })

  it('detecta el idioma del navegador', () => {
    expect(detectLang(['es-ES'])).toBe('es')
    expect(detectLang(['pt-BR', 'en'])).toBe('es')
    expect(detectLang(['en-US'])).toBe('en')
    expect(detectLang(['de-DE'])).toBe('en')
    expect(detectLang([])).toBe('es')
  })

  it('en inglés: nombres de temas, notación y jugadas escritas', () => {
    expect(Object.keys(THEME_NAMES_EN).sort()).toEqual(Object.keys(THEME_NAMES).sort())
    setLangForTests('en', en)
    expect(localSan('Nf3')).toBe('Nf3')
    expect(spokenMove('Nxe5+')).toBe('knight takes on e5, check')
    expect(parseMoveInput(START, 'Nf3')).toBe('g1f3')
    expect(parseMoveInput(START, 'Cf3')).toBe('g1f3') // el español sigue valiendo
    setLangForTests('es')
    expect(localSan('Nf3')).toBe('Cf3')
    expect(spokenMove('Nxe5+')).toBe('caballo captura en e5, jaque')
  })
})
