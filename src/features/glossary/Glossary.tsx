import { createContext, Fragment, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../../i18n'
import { searchTerms, segmentText, type GlossaryTerm } from '../../lib/glossary'
import { BY_ID, getMatcher, GLOSSARY } from './terms'
import { LESSONS } from '../../content/lessons'
import MiniBoard from '../board/MiniBoard'
import Icon from '../../ui/Icon'
import Coach from '../../ui/Coach'
import SpeakButton from '../../ui/SpeakButton'
import { trapFocus } from '../../ui/focus'
import { PillarTile } from '../lessons/visual'
import { PILLAR_LOOK, pillarSoft } from '../lessons/look'

interface Scope {
  /** Reserva el término para `owner` (primera aparición en la pantalla); true si le toca marcarlo. */
  claim: (id: string, owner: string) => boolean
  open: (id: string) => void
}
const Ctx = createContext<Scope | null>(null)

/**
 * Una pantalla con términos marcados (p. ej. un paso de lección): cada término se marca solo la primera vez que
 * aparece dentro y, al tocarlo, se abre la hoja inferior. Para empezar de cero en otra pantalla, cambia su `key`.
 */
export function GlossaryScope({ children, onLesson, currentLesson }: { children: ReactNode; onLesson?: (id: string) => void; currentLesson?: string }) {
  const claims = useRef(new Map<string, string>())
  const [open, setOpen] = useState<string | null>(null)
  const [scope] = useState<Scope>(() => ({
    claim: (id, owner) => {
      const c = claims.current
      if (!c.has(id)) c.set(id, owner)
      return c.get(id) === owner
    },
    open: setOpen,
  }))
  return (
    <Ctx.Provider value={scope}>
      {children}
      {open && <GlossarySheet id={open} onClose={() => setOpen(null)} onLesson={onLesson} currentLesson={currentLesson} />}
    </Ctx.Provider>
  )
}

/** Texto con los términos del glosario marcados (fuera de un `GlossaryScope`, texto tal cual). */
export function GlossText({ text }: { text: string }) {
  const ctx = useContext(Ctx)
  const owner = useId()
  if (!ctx) return <>{text}</>
  const local = new Set<string>()
  const segs = segmentText(text, getMatcher(), (id) => !local.has(id) && ctx.claim(id, owner) && (local.add(id), true))
  return (
    <>
      {segs.map((s, i) =>
        typeof s === 'string' ? (
          <Fragment key={i}>{s}</Fragment>
        ) : (
          <button
            key={i}
            type="button"
            className="gloss-term"
            aria-haspopup="dialog"
            onClick={(e) => {
              e.stopPropagation()
              ctx.open(s.id)
            }}
          >
            {s.text}
          </button>
        ),
      )}
    </>
  )
}

/** Hoja inferior con el término: definición, mini-tablero y la lección que lo enseña. */
export function GlossarySheet({ id, onClose, onLesson, currentLesson }: { id: string; onClose: () => void; onLesson?: (id: string) => void; currentLesson?: string }) {
  const term = BY_ID.get(id)
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onCloseRef.current()
      } else if (e.key === 'Tab') trapFocus(e, ref.current)
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      if (opener?.isConnected) opener.focus()
    }
  }, [])
  if (!term) return null
  const lesson = LESSONS.find((l) => l.id === term.lesson)
  const color = (lesson && PILLAR_LOOK[lesson.pillar]?.color) || 'var(--color-calc)'
  const here = lesson?.id === currentLesson
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm animate-fade" aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-gray-800 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl outline-none animate-rise sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="mx-auto -mt-2 mb-3 block h-1.5 w-12 rounded-full bg-gray-600 sm:hidden" aria-hidden="true" />
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[30%]" style={{ color, background: pillarSoft(color) }} aria-hidden="true">
            <Icon name="book" size={26} />
          </span>
          <h2 id={titleId} className="min-w-0 flex-1 font-display text-2xl font-bold leading-tight">
            {term.term}
          </h2>
          <SpeakButton text={`${term.term}. ${term.def}`} size={40} />
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-gray-300 hover:bg-gray-700" aria-label={t('Cerrar')} onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className={`mt-4 flex gap-4 ${term.fen ? 'items-center' : ''}`}>
          {term.fen && <MiniBoard fen={term.fen} orientation={term.orientation} size={132} className="rounded-[12px] shadow-lg" />}
          <p className="text-[17px] leading-relaxed text-gray-100">{term.def}</p>
        </div>
        {lesson && (
          <button
            className="card mt-4 flex w-full items-center gap-3 p-3 text-left transition-[background-color,transform] enabled:hover:bg-gray-700 enabled:active:scale-[0.98] disabled:opacity-80"
            style={{ boxShadow: `inset 0 0 0 1.5px ${pillarSoft(color, 40)}` }}
            disabled={here || !onLesson}
            onClick={() => {
              onClose()
              onLesson?.(lesson.id)
            }}
          >
            <PillarTile pillar={lesson.pillar} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold uppercase tracking-wide text-gray-400">{here ? t('Estás en esta lección') : t('Lo aprendes en')}</span>
              <span className="block font-semibold leading-snug">{lesson.title}</span>
            </span>
            {!here && onLesson && <Icon name="arrow" size={20} />}
          </button>
        )}
      </div>
    </div>,
    document.body,
  )
}

/** Tarjeta de un término (buscador y lista del glosario). */
function TermCard({ term, onOpen }: { term: GlossaryTerm; onOpen: () => void }) {
  return (
    <button className="card flex h-full w-full items-center gap-3 p-3 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98]" onClick={onOpen}>
      {term.fen ? (
        <MiniBoard fen={term.fen} orientation={term.orientation} size={44} className="rounded-[8px]" />
      ) : (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[30%] bg-gray-700 text-gray-300" aria-hidden="true">
          <Icon name="book" size={22} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{term.term}</span>
        <span className="block truncate text-xs text-gray-400">{term.def}</span>
      </span>
    </button>
  )
}

/**
 * Glosario dentro de Lecciones: con búsqueda, los términos que casan (`limit` para mostrar solo unos pocos);
 * sin búsqueda, todos. Tocar uno abre su hoja.
 */
export function GlossaryList({ query, limit, onLesson }: { query: string; limit?: number; onLesson: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null)
  const all = query.trim() ? searchTerms(GLOSSARY, query) : GLOSSARY
  const shown = limit ? all.slice(0, limit) : all
  if (!shown.length)
    return limit ? null : (
      <div className="flex items-center gap-3 rounded-[20px] bg-gray-800 p-4" role="status">
        <Coach mood="piensa" size={56} />
        <p className="font-semibold text-gray-300">{t('Ningún término con «{q}».', { q: query.trim() })}</p>
      </div>
    )
  return (
    <section className="space-y-2" aria-label={t('Glosario')}>
      <h2 className="flex items-center gap-2 font-display text-lg font-bold">
        <Icon name="book" size={20} className="text-calc" />
        {t('Glosario')}
        <span className="text-sm font-semibold text-gray-400 tabular-nums">{all.length}</span>
      </h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((g) => (
          <li key={g.id}>
            <TermCard term={g} onOpen={() => setOpen(g.id)} />
          </li>
        ))}
      </ul>
      {open && <GlossarySheet id={open} onClose={() => setOpen(null)} onLesson={onLesson} />}
    </section>
  )
}
