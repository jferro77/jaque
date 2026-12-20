/**
 * NEW-011 Glosario enlazado: lógica pura. Los términos están en src/content/glossary.json (español) y
 * src/i18n/en/glossary.ts (inglés). `segmentText` parte un texto en trozos normales y trozos con término; solo marca
 * los términos que aún no se han «reclamado» (primera aparición por pantalla).
 */

export interface GlossaryTerm {
  id: string
  term: string
  aliases: string[]
  def: string
  fen?: string
  orientation?: 'white' | 'black'
  lesson: string
}

export type Translation = Record<string, { term: string; aliases: string[]; def: string }>

/** Términos en el idioma pedido: la traducción sustituye término, formas y definición (FEN y lección no cambian). */
export function localizeTerms(terms: GlossaryTerm[], tr?: Translation): GlossaryTerm[] {
  if (!tr) return terms
  return terms.map((t) => (tr[t.id] ? { ...t, ...tr[t.id] } : t))
}

export interface Matcher {
  re: RegExp
  /** Forma en minúsculas → id del término. */
  byForm: Map<string, string>
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Expresión con todas las formas (las más largas primero, para que «jaque doble» gane a «jaque»). */
export function buildMatcher(terms: GlossaryTerm[]): Matcher {
  const byForm = new Map<string, string>()
  for (const t of terms) for (const f of [t.term, ...t.aliases]) if (!byForm.has(f.toLowerCase())) byForm.set(f.toLowerCase(), t.id)
  const forms = [...byForm.keys()].sort((a, b) => b.length - a.length).map(escape)
  return { re: new RegExp(`(?<![\\p{L}\\p{N}])(?:${forms.join('|')})(?![\\p{L}\\p{N}])`, 'giu'), byForm }
}

export type Segment = string | { id: string; text: string }

/**
 * Trozos del texto: cadenas normales y `{ id, text }` para cada término marcado. `claim(id)` decide si el término se
 * marca (y lo reserva): así cada término solo se marca la primera vez.
 */
export function segmentText(text: string, m: Matcher, claim: (id: string) => boolean): Segment[] {
  const out: Segment[] = []
  let last = 0
  for (const hit of text.matchAll(m.re)) {
    const id = m.byForm.get(hit[0].toLowerCase())
    if (!id || !claim(id)) continue
    if (hit.index > last) out.push(text.slice(last, hit.index))
    out.push({ id, text: hit[0] })
    last = hit.index + hit[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Minúsculas y sin tildes, para buscar. */
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Términos que casan con la búsqueda: primero los que la tienen en el nombre, luego en las formas o la definición. */
export function searchTerms(terms: GlossaryTerm[], query: string): GlossaryTerm[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored: { t: GlossaryTerm; s: number }[] = []
  for (const t of terms) {
    const name = fold(t.term)
    const forms = fold(t.aliases.join(' · '))
    const all = `${name} · ${forms} · ${fold(t.def)}`
    if (!words.every((w) => all.includes(w))) continue
    scored.push({ t, s: words.every((w) => name.includes(w)) ? 0 : words.every((w) => forms.includes(w)) ? 1 : 2 })
  }
  return scored.sort((a, b) => a.s - b.s || a.t.term.localeCompare(b.t.term)).map((x) => x.t)
}

/** Errores del glosario que no necesitan ajedrez: ids únicos, campos, lecciones existentes, formas repetidas. */
export function glossaryErrors(terms: GlossaryTerm[], lessonIds: Set<string>, tr?: Translation): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  const forms = new Map<string, string>()
  for (const t of terms) {
    if (!/^[a-z0-9-]+$/.test(t.id)) errs.push(`${t.id}: id no válido`)
    if (ids.has(t.id)) errs.push(`${t.id}: id repetido`)
    ids.add(t.id)
    if (!t.term?.trim() || !t.def?.trim()) errs.push(`${t.id}: falta término o definición`)
    if (t.def && t.def.length > 140) errs.push(`${t.id}: la definición pasa de 140 caracteres`)
    if (!lessonIds.has(t.lesson)) errs.push(`${t.id}: la lección ${t.lesson} no existe`)
    for (const f of [t.term, ...(t.aliases ?? [])].map((x) => x.toLowerCase())) {
      const other = forms.get(f)
      if (other && other !== t.id) errs.push(`${t.id}: la forma «${f}» ya es de ${other}`)
      forms.set(f, t.id)
    }
    if (tr) {
      const e = tr[t.id]
      if (!e) errs.push(`${t.id}: falta la traducción`)
      else if (!e.term?.trim() || !e.def?.trim() || !e.aliases?.length) errs.push(`${t.id}: traducción incompleta`)
    }
  }
  if (tr) for (const id of Object.keys(tr)) if (!ids.has(id)) errs.push(`${id}: traducción sin término`)
  if (tr) {
    const enForms = new Map<string, string>()
    for (const [id, e] of Object.entries(tr))
      for (const f of [e.term, ...e.aliases].map((x) => x.toLowerCase())) {
        const other = enForms.get(f)
        if (other && other !== id) errs.push(`${id}: la forma traducida «${f}» ya es de ${other}`)
        enForms.set(f, id)
      }
  }
  return errs
}
