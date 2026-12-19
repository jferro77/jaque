import { useCallback, useEffect, useRef, useState } from 'react'
import {
  applyBlind,
  blindDifficulty,
  blindTarget,
  boardMap,
  checkFar,
  checkWhere,
  farSetup,
  fitsDepth,
  isLegalIn,
  MAX_K,
  MEMORY_SECONDS,
  memoryDifficulty,
  memoryQuestions,
  type BlindProgress,
  type FarSetup,
  type MemoryQuestion,
} from '../../lib/blind'
import { parseMoveInput } from '../../lib/chess'
import { selectPuzzle, solutionText, type Puzzle } from '../../lib/puzzles'
import { isProvisional } from '../../lib/glicko'
import { bandsByDistance, loadBand, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { CoachSays, HeroCard, IconTabs, type TabItem } from '../../ui/kit'
import { award } from '../gamification/store'
import GridBoard, { PieceImg, type Mark } from './GridBoard'
import { loadBlind, saveBlind } from './store'
import { t } from '../../i18n'

const CALC = 'var(--color-calc)'
type Mode = 'far' | 'memory'
const MODES: TabItem<Mode>[] = [
  { id: 'far', label: t('Ver lejos'), icon: 'eye' },
  { id: 'memory', label: t('Memoria'), icon: 'bulb' },
]
const GHOST_KEY = 'jaque:blind-ghost'
const PIECE_WORDS: Record<string, string> = {
  wQ: t('la dama blanca'),
  wR: t('la torre blanca'),
  wB: t('el alfil blanco'),
  wN: t('el caballo blanco'),
  wp: t('el peón blanco'),
  wK: t('el rey blanco'),
  bQ: t('la dama negra'),
  bR: t('la torre negra'),
  bB: t('el alfil negro'),
  bN: t('el caballo negro'),
  bp: t('el peón negro'),
  bK: t('el rey negro'),
}
const pieceWords = (pc: string) => PIECE_WORDS[pc] ?? pc

async function pickPuzzle(target: number, used: Set<string>, ok: (p: Puzzle) => boolean): Promise<Puzzle | undefined> {
  for (const b of await bandsByDistance(target)) {
    const pool = (await loadBand(b.file)).filter(ok)
    const p = selectPuzzle(pool, { rating: target, exclude: used, window: 80 })
    if (p) return p
  }
  return undefined
}

/** Tácticas a ciegas (NEW-007): «Ver lejos» y «Memoria de posición», con rating propio. */
export default function BlindPage({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<Mode>('far')
  const [prog, setProg] = useState<BlindProgress | null>(null)
  const [ghost, setGhost] = useState(() => localStorage.getItem(GHOST_KEY) === '1')
  const [delta, setDelta] = useState<number | null>(null)
  useEffect(() => {
    loadBlind().then(setProg, () => {})
  }, [])
  const toggleGhost = () =>
    setGhost((g) => {
      localStorage.setItem(GHOST_KEY, g ? '0' : '1')
      return !g
    })

  /** Registra un resultado: rating, k y XP. */
  const result = useCallback(
    (difficulty: number, ok: boolean, depthMode: boolean) => {
      if (!prog) return
      const next = applyBlind(prog, difficulty, ok, depthMode)
      setDelta(Math.round(next.rating.rating - prog.rating.rating))
      setProg(next)
      void saveBlind(next)
      if (ok) void award('blind', 6, depthMode ? `far:${prog.k}` : 'memory')
    },
    [prog],
  )

  if (!prog) return <p className="text-gray-400">{t('Cargando…')}</p>
  const rating = Math.round(prog.rating.rating)
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,520px)_1fr] xl:items-start">
      <div className="mx-auto w-full max-w-[520px] space-y-3 xl:order-2 xl:max-w-none">
        <HeroCard color={CALC} icon="eye">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow !text-white/75">{t('A ciegas')}</p>
            <button className="flex items-center gap-1 text-sm font-bold text-white/80" onClick={onBack}>
              <Icon name="back" size={16} />
              {t('Retos')}
            </button>
          </div>
          <div className="flex items-end justify-between gap-3">
            <p className="figure text-5xl leading-none text-[#c6f432] sm:text-6xl">
              {rating}
              {isProvisional(prog.rating) && <span className="text-3xl text-white/60">?</span>}
              {delta !== null && delta !== 0 && (
                <span key={prog.played} className={`ml-2 animate-pop text-2xl ${delta > 0 ? 'text-[#c6f432]' : 'text-[#ff8fbd]'}`}>
                  {delta > 0 ? `+${delta}` : delta}
                </span>
              )}
            </p>
            {mode === 'far' && (
              <span className="text-right" aria-label={t('Profundidad {k} de {max}', { k: prog.k, max: MAX_K })}>
                <span className="block text-xs font-bold text-white/70">{t('Profundidad')}</span>
                <span className="flex gap-1">
                  {Array.from({ length: MAX_K }, (_, i) => (
                    <span key={i} className={`grid h-7 w-7 place-items-center rounded-full text-sm font-extrabold ${i < prog.k ? 'bg-[#c6f432] text-[#14121f]' : 'bg-white/15 text-white/50'}`}>
                      {i + 1}
                    </span>
                  ))}
                </span>
              </span>
            )}
          </div>
        </HeroCard>
        <div className="flex items-center gap-2">
          <IconTabs items={MODES} active={mode} onPick={setMode} color={CALC} label={t('Modos a ciegas')} />
          {mode === 'far' && (
            <button className={`btn ml-auto !px-3 ${ghost ? 'btn-primary' : ''}`} aria-pressed={ghost} onClick={toggleGhost} aria-label={t('Fantasma')} title={t('Fantasma')}>
              <PieceImg piece="wN" size={22} />
              <span className="hidden sm:inline">{t('Fantasma')}</span>
            </button>
          )}
        </div>
      </div>
      <div className="mx-auto w-full max-w-[520px] xl:order-1 xl:row-span-2">
        {mode === 'far' ? <FarMode key="far" prog={prog} ghost={ghost} onResult={(d, ok) => result(d, ok, true)} /> : <MemoryMode key="memory" rating={rating} onResult={(d, ok) => result(d, ok, false)} />}
      </div>
    </div>
  )
}

function LoadFail({ retry }: { retry: () => void }) {
  return (
    <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800">
      <Notice compact title={PUZZLES_LOAD_ERROR} actions={[{ label: t('Reintentar'), primary: true, onClick: retry }]}>
        {t('Comprueba la conexión e inténtalo de nuevo.')}
      </Notice>
    </div>
  )
}

/** «Ver lejos»: el tablero no cambia; las jugadas van en texto y se juega la siguiente sobre la posición imaginada. */
function FarMode({ prog, ghost, onResult }: { prog: BlindProgress; ghost: boolean; onResult: (difficulty: number, ok: boolean) => void }) {
  const [puzzle, setPuzzle] = useState<{ p: Puzzle; s: FarSetup; k: number } | null>(null)
  const [error, setError] = useState(false)
  const [from, setFrom] = useState<string | null>(null)
  const [verdict, setVerdict] = useState<'ok' | 'bad' | null>(null)
  const [illegal, setIllegal] = useState(false)
  const [typed, setTyped] = useState('')
  const used = useRef(new Set<string>())
  const progRef = useRef(prog)
  useEffect(() => {
    progRef.current = prog
  }, [prog])

  const fetchNext = useCallback(() => {
    const { k, rating } = progRef.current
    pickPuzzle(blindTarget(rating.rating, k), used.current, (x) => fitsDepth(x, k))
      .then((p) => {
        if (!p) throw new Error('sin puzzles')
        used.current.add(p.id)
        setError(false)
        setPuzzle({ p, s: farSetup(p, k), k })
      })
      .catch((e) => {
        console.error('[jaque] A ciegas:', e)
        setError(true)
      })
  }, [])
  useEffect(() => {
    fetchNext()
  }, [fetchNext])
  const load = () => {
    setError(false)
    setPuzzle(null)
    setFrom(null)
    setVerdict(null)
    setTyped('')
    fetchNext()
  }

  if (error) return <LoadFail retry={load} />
  if (!puzzle) return <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800 text-gray-400">{t('Cargando…')}</div>
  const { p, s, k } = puzzle
  const shown = boardMap(verdict ? s.fen : s.shownFen)

  const submit = (uci: string) => {
    if (verdict) return
    if (!isLegalIn(s.fen, uci)) {
      setIllegal(true)
      window.setTimeout(() => setIllegal(false), 1200)
      setFrom(null)
      return
    }
    const ok = checkFar(p, s, uci)
    setVerdict(ok ? 'ok' : 'bad')
    setFrom(uci.slice(0, 2))
    onResult(blindDifficulty(p, k), ok)
  }
  const onTap = (sq: string) => {
    if (verdict) return
    const imagined = boardMap(s.fen)
    const mine = (x: string) => imagined.get(x)?.[0] === s.userColor[0]
    if (!from || mine(sq)) {
      if (mine(sq)) setFrom(sq)
      else {
        setIllegal(true)
        window.setTimeout(() => setIllegal(false), 1200)
      }
      return
    }
    const pc = imagined.get(from)
    const promo = pc?.[1] === 'p' && (sq[1] === '8' || sq[1] === '1') ? 'q' : ''
    submit(`${from}${sq}${promo}`)
  }
  const answer = p.moves[s.ply]
  const marks: Partial<Record<string, Mark>> = verdict
    ? { [answer.slice(0, 2)]: 'from', [answer.slice(2, 4)]: verdict === 'ok' ? 'ok' : 'target' }
    : from
      ? { [from]: 'from' }
      : {}
  const ghostMap = ghost && !verdict ? new Map(s.arrived.map((a) => [a.square, a.piece])) : undefined
  const faded = ghost && !verdict ? new Set(s.gone) : undefined

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-card)] border-2 border-gray-700 bg-gray-800 p-3" aria-label={t('Jugadas que tienes que imaginar')}>
        {s.line.map((m, i) => (
          <span key={i} className="flex animate-rise items-center gap-1.5" style={{ animationDelay: `${i * 220}ms` }}>
            <span className="figure rounded-[10px] bg-gray-900 px-2.5 py-1 text-xl">{m}</span>
            <Icon name="arrow" size={14} className="text-gray-500" />
          </span>
        ))}
        <span className={`figure grid h-10 min-w-10 place-items-center rounded-[10px] px-2 text-xl ${verdict === 'ok' ? 'bg-ok text-gray-900' : verdict === 'bad' ? 'bg-coral text-gray-900' : 'animate-pulse bg-brand text-on-brand'}`}>?</span>
        <span className="ml-auto flex items-center gap-1.5 text-sm font-bold text-gray-300">
          <PieceImg piece={s.userColor === 'white' ? 'wK' : 'bK'} size={24} />
          {s.userColor === 'white' ? t('Juegan blancas') : t('Juegan negras')}
        </span>
      </div>
      <div className={illegal ? 'shake' : ''}>
        <GridBoard
          pieces={shown}
          ghosts={ghostMap}
          faded={faded}
          marks={marks}
          orientation={s.userColor}
          coords
          onTap={verdict ? undefined : onTap}
          label={t('Posición antes de las jugadas en texto')}
        />
      </div>
      {illegal && <p className="text-center text-sm font-bold text-coral" role="alert">{t('Esa jugada no es posible en la posición imaginada')}</p>}
      {!verdict && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const uci = parseMoveInput(s.fen, typed)
            if (uci) submit(uci)
            else {
              setIllegal(true)
              window.setTimeout(() => setIllegal(false), 1200)
            }
          }}
        >
          <input className="input min-w-0 flex-1" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t('o escribe la jugada (Dxf7)')} aria-label={t('Tu jugada')} autoComplete="off" />
          <button className="btn btn-primary" disabled={!typed.trim()}>
            <Icon name="check" size={18} />
          </button>
        </form>
      )}
      {verdict && (
        <CoachSays mood={verdict === 'ok' ? 'acierto' : 'corrige'} tone={verdict === 'ok' ? 'ok' : 'bad'} title={verdict === 'ok' ? t('¡Lo has visto!') : t('No era esa')}>
          <p className="figure text-lg">{solutionText(p)}</p>
          <button className="btn btn-primary" onClick={load} autoFocus>
            <Icon name="next" size={18} />
            {t('Siguiente')}
          </button>
        </CoachSays>
      )}
    </div>
  )
}

/** «Memoria de posición»: mira unos segundos, se oculta y contesta. */
function MemoryMode({ rating, onResult }: { rating: number; onResult: (difficulty: number, ok: boolean) => void }) {
  const [round, setRound] = useState<{ fen: string; qs: MemoryQuestion[] } | null>(null)
  const [error, setError] = useState(false)
  const [phase, setPhase] = useState<'look' | 'ask' | 'done'>('look')
  const [left, setLeft] = useState(MEMORY_SECONDS)
  const [qi, setQi] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [marks, setMarks] = useState<Partial<Record<string, Mark>>>({})
  const used = useRef(new Set<string>())
  const ratingRef = useRef(rating)
  useEffect(() => {
    ratingRef.current = rating
  }, [rating])

  const fetchNext = useCallback(() => {
    // Pocas piezas al principio: la dificultad la da el número de piezas.
    const maxPieces = Math.max(8, Math.min(32, Math.round((ratingRef.current - 300) / 60)))
    pickPuzzle(ratingRef.current, used.current, (x) => boardMap(x.fen).size <= maxPieces)
      .then((p) => {
        if (!p) throw new Error('sin puzzles')
        used.current.add(p.id)
        setError(false)
        setRound({ fen: p.fen, qs: memoryQuestions(p.fen, Math.random) })
        setLeft(MEMORY_SECONDS)
      })
      .catch((e) => {
        console.error('[jaque] Memoria:', e)
        setError(true)
      })
  }, [])
  useEffect(() => {
    fetchNext()
  }, [fetchNext])
  const load = () => {
    setError(false)
    setRound(null)
    setPhase('look')
    setQi(0)
    setAnswers([])
    setMarks({})
    fetchNext()
  }
  useEffect(() => {
    if (!round || phase !== 'look') return
    const id = window.setTimeout(() => {
      setLeft((l) => l - 1)
      if (left <= 1) setPhase('ask')
    }, 1000)
    return () => window.clearTimeout(id)
  }, [round, phase, left])

  if (error) return <LoadFail retry={load} />
  if (!round) return <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800 text-gray-400">{t('Cargando…')}</div>
  const q = round.qs[qi]
  const reply = (ok: boolean, m: Partial<Record<string, Mark>>) => {
    const next = [...answers, ok]
    setAnswers(next)
    setMarks(m)
    if (next.length >= round.qs.length) {
      setPhase('done')
      onResult(memoryDifficulty(round.fen), next.every(Boolean))
    } else window.setTimeout(() => (setQi((i) => i + 1), setMarks({})), 600)
  }
  const onTap = (sq: string) => {
    if (phase !== 'ask' || q?.kind !== 'where' || answers.length > qi) return
    const ok = checkWhere(round.fen, q.piece, sq)
    const real = [...boardMap(round.fen)].find(([, pc]) => pc === q.piece)?.[0]
    reply(ok, ok ? { [sq]: 'ok' } : { [sq]: 'bad', ...(real ? { [real]: 'hint' } : {}) })
  }
  const showPieces = phase !== 'ask'
  const allOk = answers.length === round.qs.length && answers.every(Boolean)

  return (
    <div className="space-y-3">
      <div className="flex min-h-16 items-center gap-3 rounded-[var(--radius-card)] border-2 border-gray-700 bg-gray-800 p-3" aria-live="polite">
        {phase === 'look' && (
          <>
            <Icon name="eye" size={28} className="text-calc" />
            <p className="font-display text-xl font-bold">{t('Memoriza')}</p>
            <span className="figure ml-auto text-4xl tabular-nums">{left}</span>
          </>
        )}
        {phase === 'ask' && q && (
          <>
            {q.kind === 'where' ? (
              <>
                <PieceImg piece={q.piece} size={44} />
                <p className="font-display text-xl font-bold">{t('¿Dónde está {piece}?', { piece: pieceWords(q.piece) })}</p>
              </>
            ) : (
              <p className="font-display text-xl font-bold">{t('¿Qué hay en {square}?', { square: q.square })}</p>
            )}
            <span className="ml-auto flex gap-1">
              {round.qs.map((_, i) => (
                <span key={i} className={`h-3 w-3 rounded-full ${i < answers.length ? (answers[i] ? 'bg-ok' : 'bg-coral') : 'bg-gray-600'}`} />
              ))}
            </span>
          </>
        )}
        {phase === 'done' && (
          <p className="font-display text-xl font-bold">{allOk ? t('¡Memoria perfecta!') : t('{n} de {total}', { n: answers.filter(Boolean).length, total: round.qs.length })}</p>
        )}
      </div>
      {phase === 'look' && (
        <div className="h-2 overflow-hidden rounded-full bg-gray-700">
          <div className="h-full rounded-full bg-calc transition-[width] duration-1000 ease-linear" style={{ width: `${(left / MEMORY_SECONDS) * 100}%` }} />
        </div>
      )}
      <GridBoard
        pieces={showPieces ? boardMap(round.fen) : undefined}
        marks={q?.kind === 'what' && phase === 'ask' ? { ...marks, [q.square]: 'target' } : marks}
        coords
        onTap={phase === 'ask' && q?.kind === 'where' ? onTap : undefined}
        label={t('Posición para memorizar')}
      />
      {phase === 'ask' && q?.kind === 'what' && (
        <div className="grid grid-cols-4 gap-2">
          {q.options.map((o) => (
            <button
              key={o}
              className="grid aspect-square place-items-center rounded-[var(--radius-sm)] border-2 border-gray-700 bg-gray-800 transition-transform active:scale-95 disabled:opacity-60"
              disabled={answers.length > qi}
              onClick={() => reply(o === q.answer, o === q.answer ? { [q.square]: 'ok' } : { [q.square]: 'bad' })}
              aria-label={pieceWords(o)}
            >
              <PieceImg piece={o} size={48} />
            </button>
          ))}
        </div>
      )}
      {phase === 'look' && (
        <button className="btn" onClick={() => setPhase('ask')}>
          {t('Ya lo tengo')}
        </button>
      )}
      {phase === 'done' && (
        <CoachSays mood={allOk ? 'celebra' : 'anima'} tone={allOk ? 'ok' : 'brand'}>
          <button className="btn btn-primary" onClick={load} autoFocus>
            <Icon name="next" size={18} />
            {t('Siguiente')}
          </button>
        </CoachSays>
      )}
    </div>
  )
}
