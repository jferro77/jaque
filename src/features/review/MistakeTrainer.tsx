import { useCallback, useEffect, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import { playUci, uciLineToSan } from '../../lib/chess'
import { db, dueCards, gradeCard, type MistakePuzzle } from '../../lib/db'
import { localSan } from '../../lib/openings'
import { acceptableAlternative, CLASS_INFO, type Score } from '../../lib/review'
import { gradeFromResult, Rating } from '../../lib/srs'
import { getEngine } from '../engine/engine'
import MoveBadge from './MoveBadge'
import { failXp, XP } from '../../lib/xp'
import { award } from '../gamification/store'
import Notice from '../../ui/Notice'
import { t } from '../../i18n'
import { useHotkeys } from '../../ui/hotkeys'
import { coachLine } from '../../lib/coachLines'
import SessionEnd from '../gamification/SessionEnd'
import { bestComboOf, newSessionId, nextCombo } from '../../lib/session'
import { ComboBadge } from '../../ui/game'
import { juice } from '../../ui/juice'

type Status = 'loading' | 'play' | 'checking' | 'solved' | 'failed' | 'empty' | 'missing' | 'error'

const neg = (s: Score): Score => ({ cp: s.cp !== undefined ? -s.cp : undefined, mate: s.mate !== undefined ? -s.mate : undefined })

/** Errores de una partida (en orden) o los que tocan repasar; null si la partida ya no está. */
async function loadMistakes(gameId: string | undefined): Promise<MistakePuzzle[] | null> {
  if (gameId && !(await db.games.get(gameId))) return null
  if (gameId) return db.mistakes.where('gameId').equals(gameId).sortBy('ply')
  const due = await dueCards('mistake')
  return (await db.mistakes.bulkGet(due.map((c) => c.ref))).filter((x): x is MistakePuzzle => !!x)
}

/**
 * "Reintentar errores": tus errores graves y oportunidades perdidas como puzzles con repaso FSRS.
 * Vale la mejor jugada o cualquier otra que el motor considere casi igual de buena.
 */
export default function MistakeTrainer({
  gameId,
  onOpenGame,
  onGames,
}: {
  gameId?: string
  onOpenGame: (gameId: string, ply: number) => void
  onGames: () => void
}) {
  const [queue, setQueue] = useState<MistakePuzzle[]>([])
  const [p, setP] = useState<MistakePuzzle | null>(null)
  const [fen, setFen] = useState('')
  const [lastMove, setLastMove] = useState<string>()
  const [status, setStatus] = useState<Status>('loading')
  const [msg, setMsg] = useState('')
  const [hint, setHint] = useState(false)
  const [started, setStarted] = useState(0)
  const [, setTick] = useState(0)
  /** Diversión F8: resultados de la sesión (a la primera), combo y XP, para la pantalla de fin común. */
  const [results, setResults] = useState<boolean[]>([])
  const [combo, setCombo] = useState(0)
  const [xp, setXp] = useState(0)
  const [sid, setSid] = useState(newSessionId)
  const [ended, setEnded] = useState(false)

  const start = useCallback((x: MistakePuzzle | undefined) => {
    setHint(false)
    setMsg('')
    if (!x) {
      setP(null)
      setStatus('empty')
      return
    }
    setP(x)
    setFen(x.fen)
    setLastMove(undefined)
    setStatus('play')
    setStarted(Date.now())
  }, [])

  /** Sube al pulsar «Reintentar»: vuelve a cargar la lista. */
  const [attempt, setAttempt] = useState(0)
  function reload() {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }
  useEffect(() => {
    let live = true
    loadMistakes(gameId).then(
      (list) => {
        if (!live) return
        if (!list) return setStatus('missing')
        setQueue(list)
        start(list[0])
      },
      (e) => {
        console.error('[jaque] No se pudieron cargar los errores', e)
        if (live) setStatus('error')
      },
    )
    return () => {
      live = false
    }
  }, [gameId, attempt, start])

  /** `gaveUp`: ver la solución sin intentarlo; va al repaso pero no da XP ni racha. */
  async function finish(correct: boolean, gaveUp = false) {
    if (!p) return
    const grade = correct ? gradeFromResult({ correct, hinted: hint, ms: Date.now() - started }) : Rating.Again
    // Si al ponerse al día la partida ha dejado de ser un fallo, no se vuelve a crear su tarjeta.
    if (await db.mistakes.get(p.id)) await gradeCard('mistake', `mistake:${p.id}`, p.id, grade)
    const amount = gaveUp ? 0 : correct ? XP.mistakeSolved : failXp(XP.mistakeFailed, Date.now() - started)
    // Diversión F9: el mismo error solo da XP una vez al día (acertado o fallado).
    void award('mistake', amount, `${p.id}:${correct ? 'ok' : 'ko'}`, { oncePerDay: true }).then((a) => {
      if (a.amount < amount) setXp((x) => x - amount + a.amount)
    })
    const first = correct && !hint
    const c = nextCombo(combo, first)
    setCombo(c)
    setResults((r) => [...r, first])
    setXp((x) => x + amount)
    juice(correct ? (c >= 2 ? 'combo' : 'correct') : 'wrong', { combo: c })
  }

  async function onMove(uci: string) {
    if (!p || status !== 'play') return
    const after = new Chess(p.fen)
    if (!playUci(after, uci)) return
    let ok = uci === p.best || after.isCheckmate()
    if (!ok && uci !== p.played) {
      setStatus('checking')
      setMsg(t('Comprobando con el motor…'))
      try {
        const engine = getEngine()
        const best = await engine.lines(p.fen, 12, 1)
        const alt = await engine.lines(after.fen(), 12, 1)
        ok = !!best.lines[0] && !!alt.lines[0] && acceptableAlternative(best.lines[0], neg(alt.lines[0]))
      } catch {
        // Sin motor no se puede juzgar: ni acierto ni fallo, se deja probar otra vez (antes se quedaba «Comprobando…»).
        setStatus('play')
        setMsg(t('No se pudo cargar el motor de análisis. Comprueba la conexión e inténtalo de nuevo.'))
        setTick((t) => t + 1)
        return
      }
    }
    setFen(after.fen())
    setLastMove(uci)
    if (ok) {
      setStatus('solved')
      setMsg(uci === p.best ? `${coachLine('correct')} ${t('Esa es la mejor jugada.')}` : t('¡Bien! Es tan buena como la del motor.'))
      finish(true)
    } else {
      setStatus('failed')
      setMsg(uci === p.played ? t('Es lo que jugaste en la partida: sigue siendo un error.') : t('No es suficiente. Mira la solución.'))
      finish(false)
    }
    setTick((t) => t + 1)
  }

  function next() {
    const rest = queue.filter((x) => x.id !== p?.id)
    setQueue(rest)
    if (!rest.length && results.length) return setEnded(true)
    start(rest[0])
  }
  function again() {
    setResults([])
    setCombo(0)
    setXp(0)
    setSid(newSessionId())
    setEnded(false)
    reload()
  }
  function giveUp() {
    setStatus('failed')
    setMsg(t('Esta era la solución:'))
    finish(false, true)
  }
  // MEJ-008: P pista, S solución, Enter siguiente.
  useHotkeys({
    p: status === 'play' && !hint && (() => setHint(true)),
    s: status === 'play' && giveUp,
    enter: (status === 'solved' || status === 'failed') && next,
  })

  if (ended)
    return (
      <SessionEnd
        result={{ kind: 'mistakes', total: results.length, firstTry: results.filter(Boolean).length, bestCombo: bestComboOf(results), xp, id: sid }}
        primary={{ label: t('Volver a Partidas'), onClick: onGames }}
        actions={[{ label: t('Buscar más'), onClick: again }]}
      />
    )
  if (status === 'missing')
    return (
      <Notice title={t('Esta partida ya no está en este dispositivo')} icon="games" actions={[{ label: t('Ir a Partidas'), onClick: onGames, primary: true }]}>
        {t('Puede que la borraras o que el enlace sea de otro dispositivo.')}
      </Notice>
    )
  if (status === 'error')
    return <Notice title={t('No se pudieron cargar tus errores')} actions={[{ label: t('Reintentar'), onClick: reload, primary: true }]} />
  if (status === 'empty' || (!p && status !== 'loading'))
    return (
      <p className="card text-gray-300">
        {gameId ? t('Esta partida no tiene errores graves ni oportunidades perdidas tuyas.') : t('No tienes errores pendientes de repaso. ¡Buen trabajo!')}
      </p>
    )
  if (!p) return <p className="text-gray-400">{t('Cargando…')}</p>

  const done = status === 'solved' || status === 'failed'
  let solution = ''
  try {
    solution = uciLineToSan(p.fen, p.bestPv.slice(0, 5)).map(localSan).join(' ')
  } catch {
    solution = ''
  }
  const played = (() => {
    try {
      return localSan(uciLineToSan(p.fen, [p.played])[0])
    } catch {
      return p.played
    }
  })()

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      <Board
        fen={fen}
        orientation={p.color}
        movable={status === 'play' ? p.color : 'none'}
        lastMove={lastMove}
        highlights={hint ? [p.best.slice(0, 2)] : undefined}
        arrows={done ? [p.best] : undefined}
        redArrows={done && status === 'failed' ? [p.played] : undefined}
        onMove={onMove}
      />
      <div className="space-y-3">
        <div className="card">
          <p className="flex items-center gap-2 font-semibold">
            <MoveBadge cls={p.cls} /> {t('{cls} en tu partida', { cls: CLASS_INFO[p.cls].name })}
          </p>
          <p className="mt-1 text-gray-200">
            {p.color === 'white' ? t('Juegan las blancas.') : t('Juegan las negras.')} {t('En la partida jugaste')} <b>{played}</b>{t('. Encuentra una jugada mejor.')}
          </p>
          {msg && <p className={`mt-2 ${status === 'solved' ? 'text-green-400' : status === 'failed' ? 'text-red-300' : 'text-gray-300'}`}>{msg}</p>}
          {done && solution && <p className="mt-1 font-mono text-sm text-green-300">{t('Mejor línea:')} {solution}</p>}
        </div>
        <p className="flex items-center gap-3 text-sm text-gray-400">
          {t('{n} en esta sesión', { n: queue.length })}
          <ComboBadge combo={combo} />
        </p>
        <div className="flex flex-wrap gap-2">
          {status === 'play' && (
            <>
              <button className="btn" onClick={() => setHint(true)} aria-keyshortcuts="P">{t('Pista')}</button>
              <button className="btn" onClick={giveUp} aria-keyshortcuts="S">
                {t('Ver solución')}
              </button>
            </>
          )}
          {done && (
            <>
              <button className="btn btn-primary" onClick={next}>{t('Siguiente')}</button>
              <button className="btn" onClick={() => onOpenGame(p.gameId, p.ply)}>{t('Ver en la partida')}</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
