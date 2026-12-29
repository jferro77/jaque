import Icon from '../../ui/Icon'
import { GameButton, ScreenTitle } from '../../ui/game'
import Coach from '../../ui/Coach'
import type { CoachMood } from '../../ui/coachPrefs'
import Notice from '../../ui/Notice'
import { useEffect, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import MiniBoard from '../board/MiniBoard'
import { playUci, sanLineToUci, type Color } from '../../lib/chess'
import { db, dueCards, gradeCard, type RepertoireLine } from '../../lib/db'
import { openingXp } from '../../lib/xp'
import { award } from '../gamification/store'
import {
  formatLine,
  lineSteps,
  openingCardId,
  localSan,
  searchOpenings,
  type LineStep,
  type Opening,
} from '../../lib/openings'
import { gradeFromResult, Rating } from '../../lib/srs'
import { cardHealth, healthTone } from '../../lib/memory'
import { REPERTOIRES } from '../../content/repertoireData'
import { moveNote } from '../../lib/repertoire'
import { openingName } from '../../lib/openingNames'
import { ecoForLine, loadOpenings } from './openingsData'
import { moveIdea } from '../../lib/moveIdea'
import { LESSONS } from '../../content/lessons'
import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { getLang, t } from '../../i18n'
import { CoachSays, GlyphTile, HeroCard } from '../../ui/kit'
import { pillarSoft as soft } from '../lessons/look'
import { coverage, repertoireGaps, repLimit, replyStatus, type ReplyRecord, type ReplyStatus } from '../../lib/deviations'
import { currentLevel } from '../plan/level'
import { addRepertoireLine, backfillReplies } from './replyStore'
import { gradablePlies } from './guideStore'
import { FindEntry, GoalResults } from './FindEntry'
import { GuideCards, GuideResults } from './GuideCards'
import { findGoals, type Goal } from '../../lib/openingPick'
import { findBait } from '../../content/baits'
import { findGuides, guideOfRep, guidesInside, isTrapRep } from '../../content/guideIndex'
import { loadGuide, type LoadedGuide } from '../../content/guides'
import { sansOf, trapLines, trapSan } from '../../lib/guide'
import { CoverageRing, GapAnswer, GapList } from './RepGaps'
import { lineLevel, plyLabel, useExplorer } from './explorerData'
import { moveStat } from '../../lib/explorer'
import { HumanStat } from './HumanStats'

const OPENINGS = 'var(--color-openings)'

const lessonTitle = new Map(LESSONS.map((l) => [l.id, l.title]))
/** Lección del curso sobre la opción de repertorio de la línea (M-07), si existe. */
function lineLesson(line: RepertoireLine): { id: string; title: string } | undefined {
  const id = REPERTOIRES.find((r) => r.id === line.repId)?.lessons?.find((x) => lessonTitle.has(x))
  return id ? { id, title: lessonTitle.get(id)! } : undefined
}

/** Idea de una línea que viene de un repertorio del curso (la nota de src/content/repertoires/). */
function lineNote(line: RepertoireLine): string | undefined {
  const o = REPERTOIRES.find((r) => r.id === line.repId)
  const start = new Chess().fen()
  return o?.lines.find((l) => sanLineToUci(start, l.san.split(' ')).join(' ') === line.uci.join(' '))?.note
}

/** El entrenador cuenta el porqué de una jugada o de la línea (sustituye al 💡). */
function CoachTip({ text, mood = 'explica', testId }: { text: string; mood?: CoachMood; testId?: string }) {
  return (
    <div className="flex items-start gap-2" data-testid={testId}>
      <Coach mood={mood} size={40} />
      <p className="animate-rise rounded-[16px] rounded-tl-[6px] p-3 text-sm text-gray-100" style={{ background: soft(OPENINGS, 16) }}>{text}</p>
    </div>
  )
}

/** `learned`: tiene tarjetas (se estudió al menos una vez). Las nuevas salen «por aprender» (M-06). */
type LineWithDue = RepertoireLine & { due: number; total: number; learned: boolean; /** Diversión F6: peor salud de sus jugadas (0–1). */ health: number }

/** Entrenador de aperturas tipo MoveTrainer: aprender una línea y repasarla con FSRS. */
export default function OpeningTrainer({ onChooseRepertoire, onLesson, onDefend, onGuide, onRep, onFind }: { /** Abrir la ficha de un repertorio. */ onRep?: (id: string) => void; /** Encontrar tu apertura: preguntas o por lo que quieres. */ onFind?: (find: 'preguntas' | Goal) => void; onChooseRepertoire?: () => void; /** Abrir la guía de una apertura. */ onGuide?: (id: string) => void; onLesson?: (id: string) => void; /** Diversión F6: «defiende tu repertorio». */ onDefend?: () => void } = {}) {
  const [lines, setLines] = useState<LineWithDue[]>([])
  const [session, setSession] = useState<{ line: RepertoireLine; learn: boolean } | null>(null)
  /** Libro de aperturas, para el ECO de cada línea de repertorio (las guardadas antes llevan el de la opción). */
  const [book, setBook] = useState<Opening[]>([])
  /** NEW-009: lo que te juegan (por posición), tu nivel (tope de crecimiento) y el hueco que estás respondiendo. */
  const [replies, setReplies] = useState<ReplyRecord[]>([])
  const [level, setLevel] = useState(1)
  const [answering, setAnswering] = useState<ReplyStatus | null>(null)
  const [added, setAdded] = useState<string | null>(null)
  /** NEW-015: estadísticas humanas de los niveles de los huecos que se ven. */
  const explorer = useExplorer(
    repertoireGaps(replyStatus(replies, lines), repLimit(level).ply)
      .slice(0, 8)
      .map((g) => lineLevel(lines.find((l) => l.id === g.lineId), level)),
  )

  async function reload() {
    const all = await db.repertoire.orderBy('id').toArray()
    setReplies(await db.repReplies.toArray())
    const cards = await db.cards.where('kind').equals('opening').toArray()
    // MEJ-006: solo las que caben hoy en el tope de repasos; el resto sale otro día.
    const dueIds = new Set((await dueCards('opening')).map((c) => c.id))
    setLines(
      all.map((l) => {
        const mine = cards.filter((c) => c.ref === l.id)
        const userMoves = lineSteps(l.uci, l.color).filter((s) => s.byUser).length
        return {
          ...l,
          total: userMoves,
          // Las jugadas nunca estudiadas no cuentan como repaso: se aprenden primero.
          due: mine.filter((c) => dueIds.has(c.id)).length,
          learned: mine.length > 0,
          health: mine.length ? Math.min(...mine.map((c) => cardHealth(c))) : 1,
        }
      }),
    )
  }

  useEffect(() => {
    void Promise.resolve().then(reload)
    loadOpenings().then(setBook, () => {}) // sin libro se muestra el ECO guardado
    void backfillReplies()
      .then(() => db.repReplies.toArray())
      .then(setReplies, () => {})
    currentLevel().then((l) => setLevel(l.level.id), () => {})
  }, [])

  if (session)
    return (
      <TrainSession
        line={session.line}
        learn={session.learn}
        dataLevel={lineLevel(session.line, level)}
        onLesson={onLesson}
        onGuide={onGuide}
        onExit={() => {
          setSession(null)
          reload()
        }}
      />
    )

  if (answering)
    return (
      <GapAnswer
        gap={answering}
        parent={lines.find((l) => l.id === answering.lineId)}
        book={book}
        dataLevel={lineLevel(lines.find((l) => l.id === answering.lineId), level)}
        onCancel={() => setAnswering(null)}
        onDone={(id) => {
          setAnswering(null)
          setAdded(id)
          reload()
        }}
      />
    )

  const due = lines.reduce((a, l) => a + l.due, 0)
  const limit = repLimit(level)
  const status = replyStatus(replies, lines)
  const gaps = repertoireGaps(status, limit.ply).slice(0, 8)
  const gapLevel = (g: ReplyStatus) => lineLevel(lines.find((l) => l.id === g.lineId), level)
  const justAdded = added ? lines.find((l) => l.id === added) : undefined
  // En el orden en que salen en pantalla (por opción de repertorio).
  const toLearn = groupLines(lines).flatMap(([, g]) => g).filter((l) => !l.learned)
  return (
    <div className="space-y-5">
      <ScreenTitle icon="book" color={OPENINGS} title={t('Aperturas')} />
      {lines.length > 0 && (
        <HeroCard color={OPENINGS} icon="lessons" className="animate-rise">
          <div className="flex flex-wrap items-center gap-4">
            {(() => {
              const first = lines.find((l) => l.due > 0) ?? lines[0]
              return <MiniBoard fen={endFen(first)} orientation={first.color} size={112} className="shadow-lg" />
            })()}
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-[14px] bg-white/12 px-3 py-2">
                  <span className="figure block text-3xl leading-none text-[#c6f432]">{lines.length}</span>
                  <span className="text-xs font-semibold text-white/80">{lines.length === 1 ? t('línea') : t('líneas')}</span>
                </span>
                {(due > 0 || toLearn.length === 0) && (
                  <span className={`rounded-[14px] px-3 py-2 text-[#14121f] ${due > 0 ? 'bg-[#ff4d94]' : 'bg-[#4ade80]'}`}>
                    <span className="figure block text-3xl leading-none">{due > 0 ? due : <Icon name="check" size={28} />}</span>
                    <span className="text-xs font-bold">{due > 0 ? (due === 1 ? t('jugada por repasar') : t('jugadas por repasar')) : t('todo al día')}</span>
                  </span>
                )}
                {toLearn.length > 0 && (
                  <span className="rounded-[14px] bg-[#4ade80] px-3 py-2 text-gray-900" data-testid="lines-to-learn">
                    <span className="figure block text-3xl leading-none">{toLearn.length}</span>
                    <span className="text-xs font-bold">{t('por aprender')}</span>
                  </span>
                )}
              </div>
              {due === 0 && toLearn.length > 0 && (
                <button className="btn btn-primary min-h-12 rounded-full px-6 text-base" onClick={() => setSession({ line: toLearn[0], learn: true })}>
                  <Icon name="play" size={18} /> {t('Aprender la siguiente')}
                </button>
              )}
              {due > 0 && !onDefend && (
                <button className="btn btn-primary min-h-12 rounded-full px-6 text-base" onClick={() => setSession({ line: lines.find((l) => l.due > 0)!, learn: false })}>
                  <Icon name="play" size={18} /> {t('Repasar ahora')}
                </button>
              )}
              {onDefend && lines.some((l) => l.learned) && (
                // Diversión F6: el repaso como partidas rápidas contra las desviaciones del rival.
                <button className={`btn min-h-12 rounded-full px-6 text-base ${due > 0 ? 'btn-primary' : ''}`} onClick={onDefend} data-testid="defend-start">
                  <Icon name="refresh" size={18} /> {t('Defiende tu repertorio')}
                </button>
              )}
            </div>
          </div>
        </HeroCard>
      )}
      {justAdded && (
        <CoachSays mood="celebra" tone="ok" title={t('¡Hueco cubierto!')}>
          <p className="font-semibold">{justAdded.name}</p>
          <div className="mt-2 flex items-center gap-2">
            <button className="btn btn-primary" onClick={() => setSession({ line: justAdded, learn: true })}>
              <Icon name="play" size={16} /> {t('Aprender')}
            </button>
            <button className="btn btn-ghost" aria-label={t('Cerrar')} onClick={() => setAdded(null)}>
              <Icon name="close" size={16} />
            </button>
          </div>
        </CoachSays>
      )}
      {gaps.length > 0 && <GapList gaps={gaps} dataFor={(g) => explorer.get(gapLevel(g))} locked={lines.filter((l) => !guideOfRep(l.repId)).length >= limit.lines} limit={limit.lines} onAnswer={setAnswering} />}
      {onFind && <FindEntry main={lines.length === 0} onFind={onFind} />}
      {onGuide && <GuideCards onOpen={onGuide} />}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="rep-title" data-tour="opening-mine">
          <h2 id="rep-title" className="mb-3 text-xl">
            {t('Mi repertorio')}
          </h2>
          {lines.length === 0 && (
            <div className="card flex flex-wrap items-center gap-4">
              <Coach mood="explica" size={72} />
              <p className="min-w-[60%] flex-1 font-semibold text-gray-200 sm:min-w-0">{t('Aún no tienes líneas. Elige un repertorio para tu nivel o busca una apertura suelta.')}</p>
              {onChooseRepertoire && (
                <button className={`btn ${onFind ? '' : 'btn-primary'}`} onClick={onChooseRepertoire}>
                  {t('Elegir repertorio')}
                </button>
              )}
            </div>
          )}
          <div className="space-y-3">
            {groupLines(lines).map(([title, group], gi) => {
              const gDue = group.reduce((a, l) => a + l.due, 0)
              const cov = coverage(status, new Set(group.map((l) => l.id)))
              return (
                <details key={gi} open={lines.length <= 12} className="card group/det p-0 sm:p-0">
                  <summary className="flex list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-bold">{title}</span>
                      <span className="text-sm text-gray-400">
                        {group.length} {group.length === 1 ? t('línea') : t('líneas')}
                      </span>
                    </span>
                    {cov.total > 0 && <CoverageRing covered={cov.covered} total={cov.total} />}
                    {gDue > 0 && <span className="rounded-full bg-coral px-2.5 py-0.5 text-sm font-bold text-gray-900">{gDue}</span>}
                    <span className="text-gray-400 transition-transform group-open/det:rotate-90">
                      <Icon name="arrow" size={18} />
                    </span>
                  </summary>
                  {(() => {
                    // Su ficha: qué dominas, el rival que se sale del guion y tus partidas.
                    const guide = guideOfRep(group[0].repId)
                    const open = guide ? onGuide && (() => onGuide(guide.id)) : group[0].repId && onRep && REPERTOIRES.some((r) => r.id === group[0].repId) ? () => onRep(group[0].repId!) : undefined
                    return (
                      open && (
                        <div className="border-t border-gray-700 px-4 py-3">
                          <button className="btn min-h-11 w-full" onClick={open} data-testid="open-sheet">
                            <Icon name="target" size={18} /> {t('Practicar esta apertura')}
                          </button>
                        </div>
                      )
                    )
                  })()}
                  <ul className="divide-y divide-gray-700 border-t border-gray-700">
                    {group.map((l) => (
                      <li key={l.id} className="flex gap-3 px-4 py-3">
                        <button
                          onClick={() => setSession({ line: l, learn: false })}
                          aria-label={t('Repasar {name}', { name: l.name })}
                          className={`relative h-fit rounded-[8px] ${l.learned ? `g-health is-${healthTone(l.health)} !p-0 !bg-transparent !border-0 !shadow-none` : ''}`}
                          style={{ ['--sat' as string]: String(0.25 + 0.75 * l.health) }}
                          data-tone={l.learned ? healthTone(l.health) : undefined}
                        >
                          <span className="g-health-icon block">
                            <MiniBoard fen={endFen(l)} orientation={l.color} size={84} />
                          </span>
                          {!l.learned && (
                            <span className="absolute -right-1.5 -top-1.5 rounded-full bg-openings px-1.5 text-[11px] font-black text-gray-900 ring-2 ring-gray-800">
                              {t('Nueva')}
                            </span>
                          )}
                          {l.due > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-coral px-1 text-xs font-black text-gray-900 ring-2 ring-gray-800">
                              {l.due}
                            </span>
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                        <p className="font-semibold">
                          {l.repId ? l.name.split(' — ').slice(1).join(' — ') || l.name : l.name}{' '}
                          <span className="text-sm font-normal text-gray-400">{l.repId ? ecoForLine(book, l.uci, l.eco) : l.eco}</span>
                        </p>
                        <p className="text-sm text-gray-400">
                          {l.color === 'white' ? t('Con blancas') : t('Con negras')} · {formatLine(lineSteps(l.uci, l.color))}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button className={`btn ${l.due > 0 ? 'btn-primary' : ''}`} onClick={() => setSession({ line: l, learn: false })}>
                            <Icon name="refresh" size={16} />
                            {t('Repasar')}
                          </button>
                          <button className={`btn ${!l.learned && !l.due ? 'btn-primary' : ''}`} onClick={() => setSession({ line: l, learn: true })}>
                            <Icon name="play" size={16} />
                            {t('Aprender')}
                          </button>
                          <button
                            className="btn btn-ghost text-gray-400"
                            aria-label={t('Quitar {name}', { name: l.name })}
                            title={t('Quitar')}
                            onClick={async () => {
                              await db.repertoire.delete(l.id)
                              await db.cards.where('ref').equals(l.id).delete()
                              reload()
                            }}
                          >
                            <Icon name="trash" size={18} />
                          </button>
                        </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </details>
              )
            })}
          </div>
        </section>
        <AddLine onAdded={reload} onGuide={onGuide} onFind={onFind} />
      </div>
    </div>
  )
}

/** Agrupa las líneas por opción de repertorio del curso; las líneas sueltas, al final. */
function groupLines(lines: LineWithDue[]): [string, LineWithDue[]][] {
  const groups = new Map<number, LineWithDue[]>()
  const guided = new Map<string, LineWithDue[]>()
  for (const l of [...lines].sort((x, y) => x.addedAt - y.addedAt)) {
    const g = guideOfRep(l.repId)
    if (g) {
      guided.set(g.id, [...(guided.get(g.id) ?? []), l])
      continue
    }
    const i = REPERTOIRES.findIndex((r) => r.id === l.repId)
    // Orden del curso (nivel y casilla: blancas, 1.e4, 1.d4); las líneas sueltas, al final.
    const k = i < 0 ? REPERTOIRES.length : i
    groups.set(k, [...(groups.get(k) ?? []), l])
  }
  const loose = groups.get(REPERTOIRES.length)
  groups.delete(REPERTOIRES.length)
  return [
    ...[...groups].sort(([a], [b]) => a - b).map(([k, g]): [string, LineWithDue[]] => [REPERTOIRES[k].name, g]),
    // Las guías, con el nombre con que se guardaron sus líneas (en el idioma de entonces).
    ...[...guided.values()].map((g): [string, LineWithDue[]] => [g[0].name.split(' — ')[0], g]),
    ...(loose ? [[t('Otras líneas'), loose] as [string, LineWithDue[]]] : []),
  ]
}

/** Las defensas y contragambitos se estudian con negras; el resto, con blancas. */
const defaultColor = (name: string): Color => (/Defen[cs]e|Countergambit|Declined/.test(name) ? 'black' : 'white')

function AddLine({ onAdded, onGuide, onFind }: { onAdded: () => void; onGuide?: (id: string) => void; onFind?: (goal: Goal) => void }) {
  const [all, setAll] = useState<Opening[]>([])
  const [q, setQ] = useState('')
  /** null: cada resultado usa el color que le corresponde (defensas con negras). */
  const [color, setColor] = useState<Color | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    loadOpenings().then(setAll, (e) => {
      console.error('[jaque] Aperturas:', e)
      setLoadError(true)
    })
  }, [attempt])

  const retry = () => {
    setLoadError(false)
    setAttempt((a) => a + 1)
  }
  const results = q.length >= 2 ? searchOpenings(all, q, 20) : []
  return (
    <section className="card h-fit lg:sticky lg:top-8" data-tour="opening-add">
      <div className="mb-3 flex items-center gap-3">
        <GlyphTile icon="analysis" color={OPENINGS} size={40} />
        <h2 className="text-xl">{t('Añadir una línea')}</h2>
      </div>
      <div className="mb-2 flex flex-wrap gap-2">
        <input
          className="input min-w-40 flex-1"
          aria-label={t('Buscar apertura')}
          type="search"
          placeholder={t('Siciliana, B12, trampas…')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" aria-label={t('Color')} value={color ?? ''} onChange={(e) => setColor((e.target.value || null) as Color | null)}>
          <option value="">{t('Color: automático')}</option>
          <option value="white">{t('Blancas')}</option>
          <option value="black">{t('Negras')}</option>
        </select>
      </div>
      {q.length >= 2 && all.length === 0 && loadError && (
        <Notice compact title={t('No se pudieron cargar las aperturas')} actions={[{ label: t('Reintentar'), primary: true, onClick: retry }]}>
          {t('Comprueba la conexión e inténtalo de nuevo.')}
        </Notice>
      )}
      {q.length >= 2 && all.length === 0 && !loadError && <p className="text-gray-400">{t('Cargando aperturas…')}</p>}
      {q.length >= 2 && all.length > 0 && results.length === 0 && findGuides(q).length === 0 && findGoals(q).length === 0 && (
        <p className="text-gray-400">{t('No hay ninguna apertura con «{q}». Prueba con otro nombre o un código ECO (B12).', { q })}</p>
      )}
      {onFind && <GoalResults goals={findGoals(q)} onFind={onFind} />}
      {onGuide && q.length >= 2 && <GuideResults guides={findGuides(q)} onOpen={onGuide} />}
      <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
        {results.map((o) => {
          const side = color ?? defaultColor(o.name)
          return (
          <li key={o.eco + o.name + o.pgn}>
            <button
              className="w-full rounded-[10px] p-2.5 text-left hover:bg-gray-700"
              onClick={async () => {
                await addRepertoireLine({ name: openingName(o.name), eco: o.eco, color: side, uci: o.uci })
                setQ('')
                onAdded()
              }}
            >
              <span className="font-medium">{openingName(o.name)}</span>{' '}
              <span className="text-sm text-gray-400">
                {o.eco} · {formatLine(lineSteps(o.uci, side))} · {side === 'white' ? t('con blancas') : t('con negras')}
              </span>
            </button>
          </li>
          )
        })}
      </ul>
    </section>
  )
}

export function TrainSession({
  line,
  learn,
  free = false,
  onPlay,
  dataLevel,
  onExit,
  onLesson,
  onGuide,
}: {
  line: RepertoireLine
  learn: boolean
  /** Línea que no está en tu repertorio: no deja repasos pendientes, salvo que al acabar la añadas. */
  free?: boolean
  /** Seguir jugando contra el entrenador desde el final de la línea. */
  onPlay?: (fen: string) => void
  dataLevel: number
  onExit: () => void
  onLesson?: (id: string) => void
  /** Abrir la guía a fondo de esta línea. */
  onGuide?: (id: string) => void
}) {
  const human = useExplorer([dataLevel]).get(dataLevel)
  const [steps] = useState<LineStep[]>(() => lineSteps(line.uci, line.color))
  const [note] = useState(() => lineNote(line))
  const [lesson] = useState(() => lineLesson(line))
  /** Nota del autor para la jugada `i` (JQ-003), si la tiene; si no, se explica con `moveIdea`. */
  const [rep] = useState(() => REPERTOIRES.find((r) => r.id === line.repId))
  /** Línea de una guía: el porqué de cada jugada está allí. */
  const [guide, setGuide] = useState<LoadedGuide | null>(null)
  const guideId = guideOfRep(line.repId)?.id
  /** Línea de un repertorio con guía a fondo: se ofrece como la lección. */
  const [deeper] = useState(() => (guideId || !line.repId ? undefined : guidesInside(line.color, [{ san: steps.map((s) => s.san).join(' ') }])[0]))
  useEffect(() => {
    if (guideId) loadGuide(guideId).then(setGuide, () => {})
  }, [guideId])
  /** Línea de una trampa: sus textos van aparte, y el cebo se pide a sabiendas. */
  const lineSan = steps.map((s) => s.san).join(' ')
  const trap = isTrapRep(line.repId) ? guide?.guide.traps?.find((x) => `${lineSan} `.startsWith(`${trapSan(x)} `)) : undefined
  const notes = guide && (trap ? trapLines(guide.guide, trap).guide.notes : guide.guide.notes)
  const keyNote = (i: number) => {
    const sans = steps.slice(0, i + 1).map((x) => x.san)
    return notes?.[sans.join(' ')]?.text ?? moveNote(rep, sans)
  }
  /** Idea de la última jugada tuya (M-07): se cuenta en el momento de jugarla. */
  const [idea, setIdea] = useState<string | null>(null)
  /** Jugada fuera del repertorio (A-03): si pierde algo, se dice qué. */
  const [offBook, setOffBook] = useState<WrongMove | null>(null)
  const [ply, setPly] = useState(0)
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [showAnswer, setShowAnswer] = useState(false)
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const [, setTick] = useState(0)
  // Lo fija el efecto de abajo al llegar cada jugada del usuario.
  const plyStart = useRef(0)
  const times = useRef<Record<number, number>>({})

  // Avanza automáticamente las jugadas del rival.
  useEffect(() => {
    if (ply >= steps.length) {
      if (!done) finish()
      return
    }
    if (!steps[ply].byUser) {
      const t = setTimeout(() => setPly((p) => p + 1), 450)
      return () => clearTimeout(t)
    }
    plyStart.current = Date.now()
    // Solo depende de la jugada: `steps` no cambia (useState) y `finish` se toma de este mismo render, con los
    // errores ya al día. Añadir `finish` reiniciaría el temporizador del rival en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ply])

  const [inRepertoire, setInRepertoire] = useState(!free)

  async function saveCards() {
    const plies = new Set(await gradablePlies(line, steps.filter((x) => x.byUser).map((x) => x.ply)))
    for (const s of steps.filter((x) => plies.has(x.ply))) {
      const wrong = errors.has(s.ply)
      const grade = wrong
        ? Rating.Again
        : learn
          ? Rating.Good
          : gradeFromResult({ correct: true, ms: times.current[s.ply] })
      await gradeCard('opening', openingCardId(line.id, s.ply), line.id, grade)
    }
  }

  async function finish() {
    setDone(true)
    if (inRepertoire) await saveCards()
    const userMoves = steps.filter((x) => x.byUser).length
    // Diversión F9: repetir la misma línea el mismo día no vuelve a dar XP.
    award('opening', openingXp(userMoves - errors.size), line.id, { oncePerDay: true })
  }

  function onMove(uci: string) {
    const s = steps[ply]
    if (!s?.byUser) return
    if (uci === s.uci) {
      times.current[s.ply] = Date.now() - plyStart.current
      setShowAnswer(false)
      setMessage('')
      setOffBook(null)
      const why = keyNote(ply) ?? moveIdea(s.fen, s.uci)
      setIdea(why ? `${localSan(s.san)}: ${why}` : null)
      setPly(ply + 1)
    } else if (trap && s.ply === sansOf(trap.after).length) {
      setShowAnswer(true)
      setMessage(t('Aquí el cebo es {move}. Juégalo para seguir.', { move: localSan(s.san) }))
    } else void offLine(s, uci)
  }

  /** Otra jugada: si es el cebo de una trampa de la guía, no es un fallo. */
  async function offLine(s: LineStep, uci: string) {
    const san = playUci(new Chess(s.fen), uci)?.san ?? uci
    const bait = await findBait(line.color, steps.slice(0, s.ply).map((x) => x.san), san)
    if (bait) {
      setShowAnswer(true)
      setMessage(t('¡Eso es una trampa de tu guía! Aquí seguimos con {best}.', { best: localSan(s.san) }))
    } else {
      setErrors((e) => new Set(e).add(s.ply))
      setShowAnswer(true)
      const why = moveIdea(s.fen, s.uci)
      setMessage(t('En tu repertorio se juega {move}. Juégala para seguir.', { move: localSan(s.san) + (why ? `: ${why.charAt(0).toLowerCase()}${why.slice(1, -1)}` : '') }))
      setOffBook({ fen: s.fen, wrong: uci })
      setTick((t) => t + 1)
    }
  }

  const fen = ply < steps.length ? steps[ply].fen : null
  const current = steps[ply]
  const hintArrow = current?.byUser && (learn || showAnswer) ? [current.uci] : undefined
  const userCount = steps.filter((s) => s.byUser).length

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
      <Board
        fen={fen ?? endFen(line)}
        orientation={line.color}
        movable={done ? 'none' : line.color}
        lastMove={ply > 0 ? steps[ply - 1].uci : undefined}
        arrows={learn ? hintArrow : undefined}
        redArrows={!learn ? hintArrow : undefined}
        onMove={onMove}
      />
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <GlyphTile icon={learn ? 'play' : 'refresh'} color={OPENINGS} size={44} />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl leading-tight">{line.name}</h2>
            <p className="text-sm font-bold" style={{ color: OPENINGS }}>
              {learn ? t('Aprender: juega la flecha') : t('Repaso: recuerda tu jugada')}
            </p>
          </div>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-gray-700" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.min(ply, steps.length)} aria-label={t('Progreso de la línea')}>
          <div className="h-full rounded-full bg-openings transition-[width] duration-300" style={{ width: `${(Math.min(ply, steps.length) / Math.max(1, steps.length)) * 100}%` }} />
        </div>
        <p className="font-mono text-sm text-gray-300">{formatLine(steps, ply) || '—'}</p>
        {(() => {
          // NEW-015: cómo les va a las personas con la última jugada y cuál juegan más ahí.
          const i = Math.min(ply, steps.length) - 1
          const stat = i >= 0 ? moveStat(human, line.uci.slice(0, i + 1), line.color) : undefined
          return stat && human ? <HumanStat stat={stat} label={plyLabel(i, steps[i].san)} topLabel={plyLabel(i, stat.top)} band={human.band} /> : null
        })()}
        {learn && !done && current?.byUser &&
          (keyNote(ply) ? (
            <CoachTip mood="pista" testId="move-note" text={`${t('Juega')} ${localSan(current.san)}: ${keyNote(ply)}`} />
          ) : (
            <CoachTip mood="pista" text={`${t('Juega')} ${localSan(current.san)}: ${moveIdea(current.fen, current.uci).toLowerCase()}`} />
          ))}
        {idea && !learn && !message && !done && <CoachTip mood="acierto" testId="move-idea" text={idea} />}
        {note && (learn || done) && <CoachTip text={note} />}
        {message && (
          <CoachSays mood="corrige" tone="bad" size={44}>
            <p className="font-semibold text-gray-100">{message}</p>
            <WhyWrong move={offBook} showIdea={false} />
          </CoachSays>
        )}
        {done && (
          <CoachSays mood={errors.size === 0 ? 'celebra' : 'acierto'} tone="ok" title={t('¡Línea completada!')}>
            <p className="figure text-2xl text-ok">
              {userCount - errors.size}/{userCount}
            </p>
            {errors.size > 0 && inRepertoire && <p className="text-sm">{t('Los fallos volverán antes en tu repaso.')}</p>}
          </CoachSays>
        )}
        {lesson && onLesson && (learn || done) && (
          <button className="flex w-full items-center gap-3 rounded-[16px] p-2 text-left font-semibold hover:bg-gray-800" onClick={() => onLesson(lesson.id)}>
            <GlyphTile icon="lessons" color="var(--color-brand)" size={36} />
            <span className="min-w-0 flex-1">{t('Lección de esta apertura: {title}', { title: lesson.title })}</span>
            <Icon name="arrow" size={18} />
          </button>
        )}
        {deeper && onGuide && (learn || done) && (
          <button className="flex w-full items-center gap-3 rounded-[16px] p-2 text-left font-semibold hover:bg-gray-800" onClick={() => onGuide(deeper.id)} data-testid="line-guide">
            <GlyphTile icon="openings" color="var(--color-openings)" size={36} />
            <span className="min-w-0 flex-1">{t('Guía a fondo: {name}', { name: getLang() === 'en' ? deeper.nameEn : deeper.name })}</span>
            <Icon name="arrow" size={18} />
          </button>
        )}
        {done && onPlay && (
          <GameButton icon="swords" className="w-full" onClick={() => onPlay(endFen(line))}>
            {t('Seguir jugando')}
          </GameButton>
        )}
        <div className="flex flex-wrap gap-2">
          {done && !inRepertoire && (
            <button
              className="btn"
              onClick={async () => {
                setInRepertoire(true)
                await addRepertoireLine(line)
                await saveCards()
              }}
            >
              <Icon name="star" size={18} />
              {t('Añadir a mi repertorio')}
            </button>
          )}
          {!done && !learn && current?.byUser && (
            <button
              className="btn"
              onClick={() => {
                setErrors(new Set(errors).add(current.ply))
                setShowAnswer(true)
              }}
            >
              <Icon name="bulb" size={18} />
              {t('No me acuerdo')}
            </button>
          )}
          <button className="btn" onClick={onExit}>
            {done ? t('Volver') : t('Salir')}
          </button>
        </div>
      </div>
    </div>
  )
}

function endFen(line: RepertoireLine): string {
  const c = new Chess()
  for (const u of line.uci) playUci(c, u)
  return c.fen()
}
