import { useEffect, useState } from 'react'
import Icon from '../../ui/Icon'
import Board from '../board/Board'
import MiniBoard from '../board/MiniBoard'
import type { RepertoireLine } from '../../lib/db'
import { addRepertoireLine, fenOf, lastMoveLabel } from './replyStore'
import type { ReplyStatus } from '../../lib/deviations'
import { identifyOpening, lineSteps, formatLine, type Opening } from '../../lib/openings'
import { openingName } from '../../lib/openingNames'
import { getEngine } from '../engine/engine'
import { t } from '../../i18n'
import { CoachSays, GlyphTile, SectionHead } from '../../ui/kit'
import { Chess } from '../../lib/chessjs'
import { moveStat, topMoves, type ExplorerData } from '../../lib/explorer'
import { plyLabel, useExplorer } from './explorerData'
import { WdlBar } from './HumanStats'

const OPENINGS = 'var(--color-openings)'

/** Anillo de cobertura: cuántas de las respuestas que te juegan tienes. */
export function CoverageRing({ covered, total, size = 44 }: { covered: number; total: number; size?: number }) {
  const r = size / 2 - 4
  const len = 2 * Math.PI * r
  const full = covered === total
  const color = full ? '#4ade80' : 'var(--color-openings)'
  return (
    <span
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={t('Cubres {c} de las {n} respuestas que te juegan', { c: covered, n: total })}
      title={t('Cubres {c} de las {n} respuestas que te juegan', { c: covered, n: total })}
      data-testid="coverage"
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={5} className="text-gray-700" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${(covered / Math.max(1, total)) * len} ${len}`} />
      </svg>
      <span className="figure absolute text-[11px] font-bold leading-none">
        {covered}/{total}
      </span>
    </span>
  )
}

/** Lista «te juegan y no lo tienes» (NEW-009). */
export function GapList({
  gaps,
  locked,
  limit,
  onAnswer,
  dataFor,
}: {
  gaps: ReplyStatus[]
  locked: boolean
  limit: number
  onAnswer: (g: ReplyStatus) => void
  /** NEW-015: estadísticas humanas de la franja del hueco, si ya están cargadas. */
  dataFor?: (g: ReplyStatus) => ExplorerData | undefined
}) {
  return (
    <section className="space-y-3" data-testid="rep-gaps">
      <div className="flex flex-wrap items-center gap-2">
        <SectionHead icon="target" color="var(--color-coral)">
          {t('Te juegan y no lo tienes')}
        </SectionHead>
        {locked && (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-gray-800 px-3 py-1 text-xs font-bold text-gray-300" data-testid="rep-limit">
            <Icon name="lock" size={14} /> {t('Tope de tu nivel: {n} líneas', { n: limit })}
          </span>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {gaps.map((g) => {
          const move = lastMoveLabel(g.uci, g.color)
          return (
            <li key={g.id} className="card flex flex-col items-center gap-2 p-3 sm:p-3" title={t('Te han jugado {move} {n} veces y no lo tienes', { move, n: g.count })}>
              <div className="relative">
                <MiniBoard fen={fenOf(g.uci)} orientation={g.color} size={104} />
                <span className="absolute -right-2 -top-2 z-10 rounded-full bg-coral px-2 py-0.5 text-sm font-black text-gray-900 ring-2 ring-gray-800">
                  {g.count}×
                </span>
              </div>
              <p className="figure text-xl leading-none">{move}</p>
              <GapHuman gap={g} data={dataFor?.(g)} />
              <p className="sr-only">{t('Te han jugado {move} {n} veces y no lo tienes', { move, n: g.count })}</p>
              <button className="btn btn-primary w-full gap-1 whitespace-nowrap px-1.5 text-[13px]" disabled={locked} onClick={() => onAnswer(g)}>
                <Icon name={locked ? 'lock' : 'play'} size={14} /> {t('Añadir respuesta')}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** NEW-015: cómo te va contra esa respuesta y la contestación que más juegan las personas de tu franja. */
function GapHuman({ gap, data }: { gap: ReplyStatus; data?: ExplorerData }) {
  const stat = moveStat(data, gap.uci, gap.color)
  const best = topMoves(data, gap.uci, gap.color, 1)[0]
  if (!stat || !data) return null
  const label = plyLabel(gap.uci.length - 1, stat.san)
  const answer = best ? plyLabel(gap.uci.length, best.san) : null
  const text = t('Contra {move}, las personas de {lo}–{hi} con tu color ganan {w} %, hacen tablas {d} % y pierden {l} % ({n} partidas).', {
    move: label,
    lo: data.band[0],
    hi: data.band[1],
    w: stat.win,
    d: stat.draw,
    l: stat.loss,
    n: stat.n,
  })
  return (
    <div className="flex w-full flex-col items-center gap-1.5" role="img" aria-label={answer ? `${text} ${t('La respuesta más jugada: {move}.', { move: answer })}` : text} title={text} data-testid="gap-human">
      <WdlBar stat={stat} className="w-full" />
      {answer && (
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-800 px-2 py-0.5 text-xs font-bold text-gray-200">
          <Icon name="crown" size={12} /> {answer}
        </span>
      )}
    </div>
  )
}

/** Elegir la respuesta a un hueco: el motor propone la mejor; puedes jugar otra en el tablero. */
export function GapAnswer({
  gap,
  parent,
  book,
  dataLevel,
  onDone,
  onCancel,
}: {
  gap: ReplyStatus
  parent?: RepertoireLine
  book: Opening[]
  /** NEW-015: nivel (franja de rating) de las estadísticas humanas. */
  dataLevel: number
  onDone: (lineId: string) => void
  onCancel: () => void
}) {
  const fen = fenOf(gap.uci)
  const [best, setBest] = useState<string | null>(null)
  const [mine, setMine] = useState<string | null>(null)
  const [thinking, setThinking] = useState(true)
  const choice = mine ?? best
  const human = useExplorer([dataLevel]).get(dataLevel)
  const humanTop = topMoves(human, gap.uci, gap.color, 3)

  useEffect(() => {
    let live = true
    const eng = getEngine()
    eng
      .analyse(fen, { depth: 16, movetime: 2500 })
      .then((m) => live && setBest(m))
      .catch(() => {})
      .finally(() => live && setThinking(false))
    return () => {
      live = false
      eng.stop()
    }
  }, [fen])

  const move = lastMoveLabel(gap.uci, gap.color)
  const full = choice ? [...gap.uci, choice] : null
  const opening = full ? identifyOpening(book, full) : undefined
  // El nombre del libro solo si habla de esta posición (no el de la apertura de antes del hueco).
  const named = opening && opening.uci.length >= gap.uci.length ? openingName(opening.name) : undefined
  const label = named ?? t('Contra {move}', { move })

  async function add() {
    if (!full) return
    const base = parent?.repId ? parent.name.split(' — ')[0] : undefined
    const id = await addRepertoireLine({
      name: base ? `${base} — ${label}` : label,
      eco: opening?.eco ?? parent?.eco ?? '',
      color: gap.color,
      uci: full,
      repId: parent?.repId,
    })
    onDone(id)
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]" data-testid="gap-answer">
      <Board fen={fen} orientation={gap.color} movable={gap.color} lastMove={gap.uci.at(-1)} arrows={choice ? [choice] : undefined} onMove={(u) => setMine(u)} />
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <GlyphTile icon="target" color={OPENINGS} size={44} />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl leading-tight">{t('Contra {move}', { move })}</h2>
            <p className="text-sm text-gray-400">
              {gap.count}× · {formatLine(lineSteps(gap.uci, gap.color))}
            </p>
          </div>
        </div>
        <CoachSays mood={thinking && !choice ? 'piensa' : 'pista'} size={48}>
          {thinking && !choice ? (
            <p className="font-semibold">{t('Pensando…')}</p>
          ) : choice && full ? (
            <div>
              <p className="figure text-3xl leading-none" data-testid="gap-choice">
                {lastMoveLabel(full, gap.color)}
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-200">{named ?? (choice === best ? t('La mejor según el motor') : t('Tu elección'))}</p>
              {choice === best && named && <p className="text-xs text-gray-400">{t('La mejor según el motor')}</p>}
            </div>
          ) : (
            <p className="font-semibold">{t('Juega tu respuesta en el tablero.')}</p>
          )}
        </CoachSays>
        {humanTop.length > 0 && human && (
          <div className="space-y-1.5" data-testid="gap-human-top">
            <p className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
              <Icon name="swords" size={14} /> {t('Lo que juegan las personas de {lo}–{hi}', { lo: human.band[0], hi: human.band[1] })}
            </p>
            {humanTop.map((m, i) => {
              const uci = sanToUci(fen, m.san)
              const label = plyLabel(gap.uci.length, m.san)
              return (
                <button
                  key={m.san}
                  className={`flex w-full items-center gap-2 rounded-[12px] px-2 py-1.5 text-left hover:bg-gray-800 ${uci && uci === choice ? 'bg-gray-800 ring-2 ring-openings' : ''}`}
                  onClick={() => uci && setMine(uci)}
                  aria-label={t('{move}: ganas {w} %, tablas {d} %, pierdes {l} % ({n} partidas)', { move: label, w: m.win, d: m.draw, l: m.loss, n: m.n })}
                >
                  <span className="figure w-16 shrink-0 font-bold">{label}</span>
                  <WdlBar stat={m} />
                  <span className="w-4 shrink-0 text-[#c6f432]">{i === 0 && <Icon name="crown" size={14} />}</span>
                </button>
              )
            })}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary min-h-12 rounded-full px-6" disabled={!full} onClick={add}>
            <Icon name="check" size={18} /> {t('Añadir a mi repertorio')}
          </button>
          {mine && best && mine !== best && (
            <button className="btn" onClick={() => setMine(null)}>
              <Icon name="bulb" size={16} /> {t('La del motor')}
            </button>
          )}
          <button className="btn" onClick={onCancel}>
            {t('Cancelar')}
          </button>
        </div>
      </div>
    </div>
  )
}

/** UCI de una jugada SAN en `fen` (null si no es legal). */
function sanToUci(fen: string, san: string): string | null {
  try {
    const m = new Chess(fen).move(san)
    return m.from + m.to + (m.promotion ?? '')
  } catch {
    return null
  }
}
