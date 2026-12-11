import Icon from '../../ui/Icon'
import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { playUci, sanLineToUci, type Color } from '../../lib/chess'
import { db, gradeCard, type RepertoireLine } from '../../lib/db'
import { openingXp } from '../../lib/xp'
import { award } from '../gamification/store'
import {
  formatLine,
  lineId,
  lineSteps,
  openingCardId,
  parseOpening,
  sanToSpanish,
  searchOpenings,
  type LineStep,
  type Opening,
  type OpeningTuple,
} from '../../lib/openings'
import { gradeFromResult, Rating } from '../../lib/srs'
import { REPERTOIRES } from '../../content/repertoires'

/** Idea de una línea que viene de un repertorio del curso (la nota de src/content/repertoires/). */
function lineNote(line: RepertoireLine): string | undefined {
  const o = REPERTOIRES.find((r) => r.id === line.repId)
  const start = new Chess().fen()
  return o?.lines.find((l) => sanLineToUci(start, l.san.split(' ')).join(' ') === line.uci.join(' '))?.note
}

let openingsP: Promise<Opening[]> | null = null
const loadOpenings = () =>
  (openingsP ??= fetch(`${import.meta.env.BASE_URL}data/openings.json`)
    .then((r) => r.json() as Promise<{ openings: OpeningTuple[] }>)
    .then((d) => d.openings.map(parseOpening)))

type LineWithDue = RepertoireLine & { due: number; total: number }

/** Entrenador de aperturas tipo MoveTrainer: aprender una línea y repasarla con FSRS. */
export default function OpeningTrainer() {
  const [lines, setLines] = useState<LineWithDue[]>([])
  const [session, setSession] = useState<{ line: RepertoireLine; learn: boolean } | null>(null)

  async function reload() {
    const now = Date.now()
    const all = await db.repertoire.orderBy('id').toArray()
    const cards = await db.cards.where('kind').equals('opening').toArray()
    setLines(
      all.map((l) => {
        const mine = cards.filter((c) => c.ref === l.id)
        const userMoves = lineSteps(l.uci, l.color).filter((s) => s.byUser).length
        return {
          ...l,
          total: userMoves,
          // Las jugadas nunca estudiadas no cuentan como repaso: se aprenden primero.
          due: mine.filter((c) => c.due <= now).length,
        }
      }),
    )
  }

  useEffect(() => {
    reload()
  }, [])

  if (session)
    return (
      <TrainSession
        line={session.line}
        learn={session.learn}
        onExit={() => {
          setSession(null)
          reload()
        }}
      />
    )

  const due = lines.reduce((a, l) => a + l.due, 0)
  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Aperturas</h1>
        <p className="mt-1 text-gray-400">
          {lines.length} {lines.length === 1 ? 'línea' : 'líneas'} en tu repertorio
          {due > 0 ? ` · ${due} jugadas pendientes de repaso` : ' · todo al día'}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="rep-title">
          <h2 id="rep-title" className="mb-3 text-xl">
            Mi repertorio
          </h2>
          {lines.length === 0 && <p className="card text-gray-400">Aún no has añadido ninguna línea. Elige un repertorio en Inicio o añade líneas sueltas.</p>}
          <div className="space-y-3">
            {groupLines(lines).map(([title, group], gi) => {
              const gDue = group.reduce((a, l) => a + l.due, 0)
              return (
                <details key={gi} open={lines.length <= 12} className="card group/det p-0 sm:p-0">
                  <summary className="flex list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-bold">{title}</span>
                      <span className="text-sm text-gray-400">
                        {group.length} {group.length === 1 ? 'línea' : 'líneas'}
                      </span>
                    </span>
                    {gDue > 0 && <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-sm font-semibold text-coral">{gDue} pendientes</span>}
                    <span className="text-gray-400 transition-transform group-open/det:rotate-90">
                      <Icon name="arrow" size={18} />
                    </span>
                  </summary>
                  <ul className="divide-y divide-gray-700 border-t border-gray-700">
                    {group.map((l) => (
                      <li key={l.id} className="px-4 py-3">
                        <p className="font-semibold">
                          {l.repId ? l.name.split(' — ').slice(1).join(' — ') || l.name : l.name}{' '}
                          <span className="text-sm font-normal text-gray-400">{l.eco}</span>
                        </p>
                        <p className="text-sm text-gray-400">
                          Con {l.color === 'white' ? 'blancas' : 'negras'} · {formatLine(lineSteps(l.uci, l.color))}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button className={`btn ${l.due > 0 ? 'btn-primary' : ''}`} onClick={() => setSession({ line: l, learn: false })}>
                            Repasar{l.due > 0 ? ` (${l.due})` : ''}
                          </button>
                          <button className="btn" onClick={() => setSession({ line: l, learn: true })}>
                            Aprender
                          </button>
                          <button
                            className="btn btn-ghost text-gray-400"
                            onClick={async () => {
                              await db.repertoire.delete(l.id)
                              await db.cards.where('ref').equals(l.id).delete()
                              reload()
                            }}
                          >
                            Quitar
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </details>
              )
            })}
          </div>
        </section>
        <AddLine onAdded={reload} />
      </div>
    </div>
  )
}

/** Agrupa las líneas por opción de repertorio del curso; las líneas sueltas, al final. */
function groupLines(lines: LineWithDue[]): [string, LineWithDue[]][] {
  const groups = new Map<number, LineWithDue[]>()
  for (const l of [...lines].sort((x, y) => x.addedAt - y.addedAt)) {
    const i = REPERTOIRES.findIndex((r) => r.id === l.repId)
    // Orden del curso (nivel y casilla: blancas, 1.e4, 1.d4); las líneas sueltas, al final.
    const k = i < 0 ? REPERTOIRES.length : i
    groups.set(k, [...(groups.get(k) ?? []), l])
  }
  return [...groups]
    .sort(([a], [b]) => a - b)
    .map(([k, g]): [string, LineWithDue[]] => [REPERTOIRES[k]?.name ?? 'Otras líneas', g])
}

function AddLine({ onAdded }: { onAdded: () => void }) {
  const [all, setAll] = useState<Opening[]>([])
  const [q, setQ] = useState('')
  const [color, setColor] = useState<Color>('white')

  useEffect(() => {
    loadOpenings().then(setAll)
  }, [])

  const results = q.length >= 2 ? searchOpenings(all, q, 20) : []
  return (
    <section className="card h-fit lg:sticky lg:top-8">
      <h2 className="mb-1 text-xl">Añadir una línea</h2>
      <p className="mb-3 text-sm text-gray-400">Busca cualquier apertura por nombre o código ECO.</p>
      <div className="mb-2 flex gap-2">
        <input
          className="input min-w-0 flex-1"
          aria-label="Buscar apertura"
          type="search"
          placeholder="Italian, Caro-Kann, B12…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" aria-label="Color" value={color} onChange={(e) => setColor(e.target.value as Color)}>
          <option value="white">Blancas</option>
          <option value="black">Negras</option>
        </select>
      </div>
      {q.length >= 2 && all.length === 0 && <p className="text-gray-400">Cargando aperturas…</p>}
      <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
        {results.map((o) => (
          <li key={o.eco + o.name + o.pgn}>
            <button
              className="w-full rounded-[10px] p-2.5 text-left hover:bg-gray-700"
              onClick={async () => {
                await db.repertoire.put({
                  id: lineId(color, o.uci),
                  name: o.name,
                  eco: o.eco,
                  color,
                  uci: o.uci,
                  addedAt: Date.now(),
                })
                setQ('')
                onAdded()
              }}
            >
              <span className="font-medium">{o.name}</span>{' '}
              <span className="text-sm text-gray-400">
                {o.eco} · {formatLine(lineSteps(o.uci, color))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function TrainSession({ line, learn, onExit }: { line: RepertoireLine; learn: boolean; onExit: () => void }) {
  const [steps] = useState<LineStep[]>(() => lineSteps(line.uci, line.color))
  const [note] = useState(() => lineNote(line))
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

  async function finish() {
    setDone(true)
    for (const s of steps.filter((x) => x.byUser)) {
      const wrong = errors.has(s.ply)
      const grade = wrong
        ? Rating.Again
        : learn
          ? Rating.Good
          : gradeFromResult({ correct: true, ms: times.current[s.ply] })
      await gradeCard('opening', openingCardId(line.id, s.ply), line.id, grade)
    }
    const userMoves = steps.filter((x) => x.byUser).length
    award('opening', openingXp(userMoves - errors.size), line.id)
  }

  function onMove(uci: string) {
    const s = steps[ply]
    if (!s?.byUser) return
    if (uci === s.uci) {
      times.current[s.ply] = Date.now() - plyStart.current
      setShowAnswer(false)
      setMessage('')
      setPly(ply + 1)
    } else {
      setErrors(new Set(errors).add(s.ply))
      setShowAnswer(true)
      setMessage(`En tu repertorio se juega ${sanToSpanish(s.san)}. Juégala para seguir.`)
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
        <h2 className="text-xl">{line.name}</h2>
        <p className="text-sm text-gray-400">
          {learn ? 'Modo aprender: juega la jugada de la flecha.' : 'Modo repaso: recuerda tu jugada.'}
        </p>
        <p className="font-mono text-gray-200">{formatLine(steps, ply) || '—'}</p>
        {note && (learn || done) && <p className="card text-sm text-gray-200">💡 {note}</p>}
        {message && <p className="text-red-300">{message}</p>}
        {done && (
          <div className="card">
            <p className="font-semibold text-green-400">¡Línea completada!</p>
            <p className="text-sm text-gray-300">
              Aciertos: {userCount - errors.size}/{userCount}. Los fallos volverán antes en tu repaso.
            </p>
          </div>
        )}
        <div className="flex gap-2">
          {!done && !learn && current?.byUser && (
            <button
              className="btn"
              onClick={() => {
                setErrors(new Set(errors).add(current.ply))
                setShowAnswer(true)
              }}
            >
              No me acuerdo
            </button>
          )}
          <button className="btn" onClick={onExit}>
            {done ? 'Volver' : 'Salir'}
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
