import { describe, expect, it } from 'vitest'
import { buildMatcher, glossaryErrors, localizeTerms, searchTerms, segmentText, type GlossaryTerm } from './glossary'
import data from '../content/glossary.json'
import en from '../i18n/en/glossary'

const T: GlossaryTerm[] = [
  { id: 'jaque', term: 'Jaque', aliases: ['jaque', 'jaques'], def: 'Ataque al rey.', lesson: 'L1' },
  { id: 'jaque-doble', term: 'Jaque doble', aliases: ['jaque doble'], def: 'Dos piezas dan jaque.', lesson: 'L2' },
  { id: 'clavada', term: 'Clavada', aliases: ['clavada', 'clavadas'], def: 'Una pieza no puede moverse.', lesson: 'L3' },
]

describe('glosario', () => {
  const m = buildMatcher(T)
  it('marca solo la primera aparición y prefiere la forma más larga', () => {
    const seen = new Set<string>()
    const claim = (id: string) => !seen.has(id) && (seen.add(id), true)
    const segs = segmentText('Un jaque doble y luego otro Jaque. La clavada y las clavadas.', m, claim)
    expect(segs.filter((s) => typeof s !== 'string')).toEqual([
      { id: 'jaque-doble', text: 'jaque doble' },
      { id: 'jaque', text: 'Jaque' },
      { id: 'clavada', text: 'clavada' },
    ])
    expect(segs.map((s) => (typeof s === 'string' ? s : s.text)).join('')).toBe('Un jaque doble y luego otro Jaque. La clavada y las clavadas.')
  })
  it('no marca dentro de otras palabras', () => {
    expect(segmentText('Desclavadas y jaqueado', m, () => true)).toEqual(['Desclavadas y jaqueado'])
  })
  it('busca sin tildes y prioriza el nombre', () => {
    expect(searchTerms(T, 'clavada').map((t) => t.id)).toEqual(['clavada'])
    expect(searchTerms(T, 'JAQUE')[0].id).toBe('jaque')
    expect(searchTerms(T, '')).toEqual([])
  })
  it('traduce sin tocar la lección', () => {
    const [t] = localizeTerms(T, { jaque: { term: 'Check', aliases: ['check'], def: 'Attack.' } })
    expect(t).toMatchObject({ term: 'Check', lesson: 'L1' })
  })
  it('el glosario real no tiene errores', () => {
    const ids = new Set(Object.keys(import.meta.glob('../content/lessons/*.json')).map((k) => k.replace(/^.*\/|\.json$/g, '')))
    expect(glossaryErrors(data.terms as GlossaryTerm[], ids, en)).toEqual([])
    expect(data.terms.length).toBeGreaterThanOrEqual(80)
  })
})
