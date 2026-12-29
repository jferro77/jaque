import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { GUIDE_FACTS } from '../../content/guideFacts'
import { guidesMet } from '../../content/guideIndex'
import { OPENING_FACTS } from '../../content/openingFacts'
import { OPENINGS, type OpeningEntry } from '../../content/openingIndex'
import { SLOT_NAMES } from '../../content/repertoires'
import { db, getSetting, setSetting } from '../../lib/db'
import { fenAfterSans } from '../../lib/guide'
import { riskOf, type Risk } from '../../lib/guideFacts'
import { FEW_LOOKED } from '../../lib/openingFacts'
import { fromLevel, goalValue, isGoal, rankByGoal, recommend, repIndex, reviveTaste, SLOTS, type Candidate, type Goal, type Pick, type Reason, type Taste } from '../../lib/openingPick'
import { SLOT_COLOR, type RepSlot } from '../../lib/repertoire'
import { getLang, t } from '../../i18n'
import { GlowBar, ScreenTitle } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import KingChip from '../../ui/KingChip'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import MiniBoard from '../board/MiniBoard'
import { GOAL_LOOK } from './goalLook'
import { RISK } from './guideLevels'
import { startRep } from './repertoireStore'

/*
 * Encontrar tu apertura (docs/plan-aperturas.md, propuestas 7 y 8): cuatro preguntas con dibujos, o la lista de las mejores
 * para lo que quieres hacer. Las cifras salen de src/content/openingFacts.json; aquí no se escribe ninguna.
 */

/** Las trampas de todas las guías: solo se cargan si se buscan. */
const TrapPicks = lazy(() => import('./TrapPicks'))

const COLOR = 'var(--color-openings)'
/** Ajuste sincronizado con las respuestas. */
const TASTE_KEY = 'openingTaste'
const MAX_OPTIONS = 3
const ALL: Candidate[] = OPENINGS.map((entry) => ({ entry, facts: OPENING_FACTS[entry.id], gives: entry.guide ? GUIDE_FACTS[entry.guide].gives : '' }))
const nameOf = (e: OpeningEntry) => (getLang() === 'en' ? e.nameEn : e.name)
/** Solo se avisa del riesgo cuando lo hay. */
const riskName = (risk: Risk) => (risk === 1 ? '' : risk === 2 ? t('Riesgo medio') : t('Riesgo alto'))

/** Abrir una apertura: su guía, o su repertorio con la línea principal delante. */
interface Open {
  onGuide: (id: string) => void
  onLine: (id: string, rep: string) => void
}

export default function FindOpening({ find, level, onExit, onTrap, ...open }: Open & { find: 'preguntas' | Goal; level: number; onExit: () => void; onTrap: (guide: string, part: string) => void }) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <button className="btn btn-ghost -ml-2 min-h-11 text-gray-400" onClick={onExit}>
        <Icon name="back" size={18} /> {t('Aperturas')}
      </button>
      {isGoal(find) ? <GoalList goal={find} level={level} onTrap={onTrap} {...open} /> : <Quiz level={level} {...open} />}
    </div>
  )
}

/** Empezar con una apertura, una sola vez aunque se toque dos. */
function useStart({ onGuide, onLine }: Open) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const start = async (e: OpeningEntry, rep: number) => {
    if (!e.reps) return onGuide(e.guide!)
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      onLine(await startRep(e.reps[rep]), e.reps[rep])
    } catch (err) {
      console.error('[jaque] Empezar apertura:', err)
      setBusy(false)
      setFailed(true)
    }
  }
  return { start, busy, failed }
}

function Chips({ c, rep, level }: { c: Candidate; rep: number; level: number }) {
  const risk = riskOf(c.facts)
  const from = fromLevel(c.entry)
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5 text-sm font-bold">
      {risk > 1 && (
        <span className="chip">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: RISK[risk].color }} aria-hidden="true" />
          {riskName(risk)}
        </span>
      )}
      {level < from && <span className="chip">{t('Nivel {n}', { n: from })}</span>}
      <span className="chip">{t('{n} jugadas', { n: c.facts.study[rep] })}</span>
    </span>
  )
}

/** La guía a fondo de una apertura que se empieza por su repertorio. */
function InDepth({ e, onGuide }: { e: OpeningEntry; onGuide: (id: string) => void }) {
  if (!e.reps || !e.guide) return null
  return (
    <button className="btn min-h-11 w-full" onClick={() => onGuide(e.guide!)} data-testid="in-depth">
      <Icon name="book" size={16} /> {t('Ver la guía')}
    </button>
  )
}

/** Si juegas esta apertura, lo que te pueden jugar antes de llegar a ella. */
function AlsoMet({ e, onGuide }: { e: OpeningEntry; onGuide: (id: string) => void }) {
  const met = guidesMet(SLOT_COLOR[e.slot], [{ san: e.start }])
  if (!met.length) return null
  return (
    <div data-testid="also-met">
      <p className="mb-1.5 text-sm text-gray-400">{t('También te puede tocar')}</p>
      <div className="flex flex-wrap gap-2">
        {met.map((g) => (
          <button key={g.id} className="btn min-h-11 flex-1" onClick={() => onGuide(g.id)}>
            {getLang() === 'en' ? g.nameEn : g.name}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Las preguntas ──────────────────────────────────────────────────────────────────────────────────────────────

interface Choice {
  label: string
  set: Partial<Taste>
  picture: ReactNode
}
const icon = (name: RichIconName, color: string) => <RichIcon name={name} color={color} size={56} />
const goalChoice = (g: Taste['style']): Choice => ({ label: GOAL_LOOK[g].name, set: { style: g }, picture: icon(GOAL_LOOK[g].icon, GOAL_LOOK[g].color) })

const QUESTIONS: { title: string; board?: string; choices: Choice[] }[] = [
  { title: t('¿Qué te divierte más?'), choices: [goalChoice('trampas'), goalChoice('ataque'), goalChoice('tranquilo')] },
  {
    title: t('¿Das un peón para atacar antes?'),
    board: 'rnbqkbnr/pppp1ppp/8/8/4P3/2N5/PP3PPP/R1BQKBNR b KQkq - 0 4',
    choices: [
      { label: t('Sí, me la juego'), set: { give: true }, picture: icon('flame', 'var(--color-flame)') },
      { label: t('No, me lo guardo'), set: { give: false }, picture: icon('lock', 'var(--color-gold)') },
    ],
  },
  {
    title: t('¿Qué tablero te gusta más?'),
    choices: [
      { label: t('Abierto'), set: { board: 'abierto' }, picture: <MiniBoard fen="r1bq1rk1/ppp2ppp/2n2n2/8/2B5/2N2N2/PPP2PPP/R1BQ1RK1 w - - 0 9" orientation="white" size={136} /> },
      { label: t('Cerrado'), set: { board: 'cerrado' }, picture: <MiniBoard fen="r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 9" orientation="white" size={136} /> },
    ],
  },
  {
    title: t('¿Cuánto quieres estudiar?'),
    choices: [
      { label: t('Lo mínimo'), set: { study: 'poco' }, picture: icon('clock', 'var(--color-gold)') },
      { label: t('Lo normal'), set: { study: 'normal' }, picture: icon('book', 'var(--color-openings)') },
      { label: t('Mucho'), set: { study: 'mucho' }, picture: icon('brain', 'var(--color-strategy)') },
    ],
  },
]

function Quiz({ level, ...open }: Open & { level: number }) {
  /** undefined: leyendo lo guardado; null: aún sin responder. */
  const [taste, setTaste] = useState<Taste | null>()
  const [answers, setAnswers] = useState<Partial<Taste>>({})
  const [step, setStep] = useState(0)
  useEffect(() => {
    getSetting<unknown>(TASTE_KEY, null).then((v) => setTaste(reviveTaste(v)), () => setTaste(null))
  }, [])

  if (taste === undefined) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (taste)
    return (
      <Results
        taste={taste}
        level={level}
        onRepeat={() => {
          setAnswers({})
          setStep(0)
          setTaste(null)
        }}
        {...open}
      />
    )

  const q = QUESTIONS[step]
  const pick = (c: Choice, el: HTMLElement) => {
    juice('tap', { el })
    const next = { ...answers, ...c.set }
    setAnswers(next)
    if (step < QUESTIONS.length - 1) return setStep(step + 1)
    const done = reviveTaste(next)
    setTaste(done)
    void setSetting(TASTE_KEY, done).catch((e) => console.error('[jaque] Gustos:', e))
  }
  return (
    <div className="space-y-5" data-testid="find-questions">
      <div className="flex items-center gap-3">
        {step > 0 && (
          <button className="btn btn-ghost min-h-11 min-w-11" aria-label={t('Pregunta anterior')} onClick={() => setStep(step - 1)}>
            <Icon name="back" size={18} />
          </button>
        )}
        <GlowBar value={step / QUESTIONS.length} color={COLOR} label={t('Pregunta {n} de {total}', { n: step + 1, total: QUESTIONS.length })} className="flex-1" />
      </div>
      <h1 className="page-title text-center" key={step} aria-live="polite">
        {q.title}
      </h1>
      {q.board && (
        <div className="flex justify-center">
          <MiniBoard fen={q.board} orientation="white" size={200} />
        </div>
      )}
      <div className={`grid gap-3 ${q.choices.length === 2 ? 'grid-cols-2' : 'sm:grid-cols-3'}`}>
        {q.choices.map((c, i) => (
          <button
            key={`${step}-${i}`}
            className={`card flex items-center gap-4 font-display text-lg font-bold leading-tight transition-transform active:scale-[0.98] ${q.choices.length === 2 ? 'flex-col justify-center px-2 text-center' : 'text-left sm:flex-col sm:text-center'}`}
            onClick={(e) => pick(c, e.currentTarget)}
          >
            {c.picture}
            <span>{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Por qué te la recomendamos, con la cifra de la que sale. */
function reasonText(p: Pick, taste: Taste): string {
  const f = p.facts
  const text: Record<Reason, () => string> = {
    trampas: () => t('En {n} de cada 100 partidas el rival es el primero en fallar.', { n: f.first[0] }),
    ataque: () => t('{n} de cada 100 partidas se ganan pronto con mate.', { n: Math.round(f.mates) }),
    tranquilo: () => t('En {n} de cada 100 partidas nadie falla al empezar.', { n: f.first[1] }),
    poco: () => t('Se aprende pronto: {n} jugadas.', { n: f.study[p.rep] }),
    abierto: () => t('Se cambian peones pronto y el tablero se abre.'),
    cerrado: () => t('Casi todos los peones siguen ahí: tablero cerrado.'),
    cerca: () =>
      taste.style === 'trampas'
        ? t('Aquí ninguna es muy de trampas. Es la que más se acerca.')
        : taste.style === 'ataque'
          ? t('Aquí ninguna es muy de ataque. Es la que más se acerca.')
          : t('Es la que más se acerca a lo que pides.'),
  }
  return text[p.reason]()
}

function Results({ taste, level, onRepeat, ...open }: Open & { taste: Taste; level: number; onRepeat: () => void }) {
  return (
    <div className="space-y-4" data-testid="find-results">
      <ScreenTitle icon="target" color={COLOR} title={t('Tus aperturas')} />
      {SLOTS.map((slot) => (
        <PickCard key={slot} slot={slot} picks={recommend(taste, level, slot, ALL).slice(0, MAX_OPTIONS)} taste={taste} level={level} {...open} />
      ))}
      <button className="btn w-full" onClick={onRepeat}>
        <Icon name="refresh" size={18} /> {t('Repetir las preguntas')}
      </button>
      <Source />
    </div>
  )
}

function PickCard({ slot, picks, taste, level, ...open }: Open & { slot: RepSlot; picks: Pick[]; taste: Taste; level: number }) {
  const [i, setI] = useState(0)
  const [have, setHave] = useState<ReadonlySet<string>>(new Set())
  const { start, busy, failed } = useStart(open)
  useEffect(() => {
    db.repertoire.toArray().then((all) => setHave(new Set(all.flatMap((l) => (l.repId ? [l.repId] : [])))), () => {})
  }, [])
  const p = picks[i]
  const e = p.entry
  const mine = e.reps ? have.has(e.reps[p.rep]) : have.has(`g:${e.guide}`)
  return (
    <section className="card space-y-3" aria-labelledby={`pick-${slot}`} data-testid={`pick-${slot}`} data-opening={e.id}>
      <h2 id={`pick-${slot}`} className="flex items-center gap-2 text-base text-gray-300">
        <KingChip color={SLOT_COLOR[slot]} /> {SLOT_NAMES[slot]}
      </h2>
      <div className="flex animate-rise gap-4" key={e.id}>
        <MiniBoard fen={fenAfterSans(e.start)} orientation={SLOT_COLOR[slot]} size={116} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight">{nameOf(e)}</p>
          <p className="mt-1 text-[15px] leading-snug text-gray-200" data-testid="pick-why">
            {reasonText(p, taste)}
          </p>
          <Chips c={p} rep={p.rep} level={level} />
        </div>
      </div>
      {failed && <p className="text-sm font-semibold text-coral">{t('No se pudo guardar. Inténtalo de nuevo.')}</p>}
      <div className="flex gap-2">
        <button className="btn btn-primary min-h-11 flex-1" disabled={busy} onClick={() => start(e, p.rep)}>
          <Icon name="play" size={16} /> {!e.reps ? t('Ver la guía') : mine ? t('Practicar') : t('Aprenderla')}
        </button>
        {picks.length > 1 && (
          <button className="btn min-h-11" onClick={() => setI((i + 1) % picks.length)}>
            <Icon name="refresh" size={16} /> {t('Otra')}
          </button>
        )}
      </div>
      <InDepth e={e} onGuide={open.onGuide} />
      <AlsoMet e={e} onGuide={open.onGuide} />
    </section>
  )
}

// ── Por lo que quieres hacer ───────────────────────────────────────────────────────────────────────────────────

const MEASURE: Record<Goal, { hint: string; value: (n: number) => string }> = {
  trampas: { hint: t('Cuántas veces el rival es el primero en fallar.'), value: (n) => t('{n} de cada 100', { n }) },
  ataque: { hint: t('Cuántas partidas se ganan con mate en 25 jugadas o menos.'), value: (n) => t('{n} de cada 100', { n: Math.round(n) }) },
  tranquilo: { hint: t('Cuántas veces nadie falla al empezar. Solo salen las de poco riesgo.'), value: (n) => t('{n} de cada 100', { n }) },
  poco: { hint: t('Cuántas jugadas hay que aprender para empezar.'), value: (n) => t('{n} jugadas', { n }) },
}

function GoalList({ goal, level, onTrap, ...open }: Open & { goal: Goal; level: number; onTrap: (guide: string, part: string) => void }) {
  const { start, busy, failed } = useStart(open)
  /** La apertura tocada: enseña su botón. Mirar la lista no mete nada en el repertorio. */
  const [shown, setShown] = useState('')
  const look = GOAL_LOOK[goal]
  const top = Math.max(...ALL.map((c) => goalValue(goal, c.facts)))
  return (
    <div className="space-y-5" data-testid="goal-list">
      <ScreenTitle icon={look.icon} color={look.color} title={look.name} />
      {goal === 'trampas' && (
        <Suspense fallback={<p className="text-gray-400">{t('Cargando…')}</p>}>
          <TrapPicks onTrap={onTrap} />
        </Suspense>
      )}
      {goal === 'trampas' && <h2 className="text-xl">{t('Aperturas donde el rival falla más')}</h2>}
      <CoachSays mood="explica" size={44}>
        <p>{MEASURE[goal].hint}</p>
      </CoachSays>
      {failed && <p className="font-semibold text-coral">{t('No se pudo guardar. Inténtalo de nuevo.')}</p>}
      {SLOTS.map((slot) => (
        <section key={slot} aria-labelledby={`goal-${slot}`}>
          <h2 id={`goal-${slot}`} className="mb-2 flex items-center gap-2 text-lg">
            <KingChip color={SLOT_COLOR[slot]} /> {SLOT_NAMES[slot]}
          </h2>
          <ul className="space-y-2">
            {rankByGoal(
              goal,
              ALL.filter((c) => c.entry.slot === slot),
            )
              .slice(0, MAX_OPTIONS)
              .map((c) => {
                const n = goalValue(goal, c.facts)
                const risk = riskOf(c.facts)
                const from = fromLevel(c.entry)
                const notes = [riskName(risk), from > level ? t('Nivel {n}', { n: from }) : ''].filter(Boolean)
                const rep = repIndex(c.entry, level, goal === 'poco')
                return (
                  <li key={c.entry.id} className="card p-0 sm:p-0">
                    <button className="flex w-full items-center gap-3 p-3 text-left" aria-expanded={shown === c.entry.id} onClick={() => setShown(shown === c.entry.id ? '' : c.entry.id)} data-testid={`opening-${c.entry.id}`}>
                      <MiniBoard fen={fenAfterSans(c.entry.start)} orientation={SLOT_COLOR[slot]} size={84} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg font-bold leading-tight">{nameOf(c.entry)}</span>
                        <span className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-gray-700" aria-hidden="true">
                          <span className="block h-full rounded-full" style={{ width: `${(100 * n) / top}%`, background: look.color }} />
                        </span>
                        <span className="mt-1 block text-sm font-bold text-gray-200">
                          {MEASURE[goal].value(n)}
                          {goal !== 'poco' && c.facts.looked < FEW_LOOKED && <span className="font-normal text-gray-400"> · {t('pocas partidas')}</span>}
                        </span>
                        {notes.length > 0 && <span className="mt-0.5 block text-sm text-gray-400">{notes.join(' · ')}</span>}
                      </span>
                      <span className={`transition-transform ${shown === c.entry.id ? 'rotate-90' : ''}`}>
                        <Icon name="arrow" size={18} />
                      </span>
                    </button>
                    {shown === c.entry.id && (
                      <div className="animate-rise space-y-3 px-3 pb-3">
                        <button className="btn btn-primary min-h-11 w-full" disabled={busy} onClick={() => start(c.entry, rep)}>
                          <Icon name="play" size={16} /> {c.entry.reps ? t('Aprenderla') : t('Ver la guía')}
                        </button>
                        <InDepth e={c.entry} onGuide={open.onGuide} />
                        <AlsoMet e={c.entry} onGuide={open.onGuide} />
                      </div>
                    )}
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
      <Source />
    </div>
  )
}

/** De dónde salen las cifras, para quien quiera saberlo. */
function Source() {
  return (
    <details className="card text-[15px] text-gray-300" data-testid="find-source">
      <summary className="cursor-pointer font-bold text-gray-100">{t('¿De dónde salen estos datos?')}</summary>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>{t('De partidas reales de aficionados en Lichess, de 1000 a 1900 puntos.')}</li>
        <li>{t('El ordenador ha mirado las 12 primeras jugadas de hasta 450 partidas por apertura. Un fallo es perder dos peones o más.')}</li>
        <li>{t('Riesgo: lo que te falta si el rival acierta siempre.')}</li>
        <li>{t('Dicen cómo suele ir cada apertura, no que vayas a ganar.')}</li>
      </ul>
    </details>
  )
}

