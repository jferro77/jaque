import data from '../../content/glossary.json'
import en from '../../i18n/en/glossary'
import { getLang } from '../../i18n'
import { buildMatcher, localizeTerms, type GlossaryTerm, type Matcher } from '../../lib/glossary'

/** NEW-011 Glosario enlazado: términos en el idioma de la interfaz, ordenados por nombre. */
export const GLOSSARY: GlossaryTerm[] = localizeTerms(data.terms as GlossaryTerm[], getLang() === 'en' ? en : undefined).sort((a, b) =>
  a.term.localeCompare(b.term, getLang()),
)
export const BY_ID = new Map(GLOSSARY.map((g) => [g.id, g]))
let matcher: Matcher | null = null
export const getMatcher = () => (matcher ??= buildMatcher(GLOSSARY))
