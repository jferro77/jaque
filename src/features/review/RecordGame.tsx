import { useEffect, useMemo, useRef, useState } from 'react'
import { t } from '../../i18n'
import { Chess } from '../../lib/chessjs'
import { pieceName, playUci } from '../../lib/chess'
import { positions, setMove } from '../../lib/handGame'
import { navArrow } from '../../lib/keys'
import { localSan } from '../../lib/openings'
import { fenOfRow } from '../../lib/start960'
import { readJson } from '../../lib/storage'
import { GameButton, ScreenTitle } from '../../ui/game'
import Icon from '../../ui/Icon'
import Board from '../board/Board'
import { VariantPicker } from '../play/SpecPicker'
import { PieceImg } from '../vision/GridBoard'
import SaveGame from './SaveGame'

/** La partida que se está apuntando: si se cierra la app, sigue donde iba. */
const DRAFT = 'jaque:record'
const USUAL = 'RNBQKBNR'

interface Draft {
  /** Primera fila de las blancas; solo en 960. */
  row?: string
  moves: string[]
}

function readDraft(v960: boolean): Draft {
  const d = readJson<Draft>(localStorage, DRAFT)
  try {
    if (d?.moves.length) {
      positions(startOf(d.row), d.moves)
      return d
    }
  } catch {
    /* un borrador estropeado no impide empezar */
  }
  return { moves: [], ...(v960 && { row: USUAL }) }
}

const startOf = (row?: string) => (row && fenOfRow(row)) || new Chess().fen()

/** Apuntar una partida jugada en un tablero de verdad, jugada a jugada, para guardarla y analizarla. */
export default function RecordGame({ v960, onSaved }: { v960: boolean; onSaved: (id: string) => void }) {
  const [draft, setDraft] = useState(() => readDraft(v960))
  /** Lo que había antes de cada cambio, para deshacerlo. */
  const [undo, setUndo] = useState<{ draft: Draft; at: number }[]>([])
  const [at, setAt] = useState(draft.moves.length)
  const [lost, setLost] = useState(0)
  const [flip, setFlip] = useState(false)
  const [saving, setSaving] = useState(false)
  const { row, moves } = draft
  const start = startOf(row)
  const badRow = !!row && !fenOfRow(row)
  const fens = useMemo(() => positions(start, moves), [start, moves])
  const total = moves.length

  useEffect(() => {
    if (moves.length) localStorage.setItem(DRAFT, JSON.stringify({ row, moves }))
    else localStorage.removeItem(DRAFT)
  }, [row, moves])

  useEffect(() => {
    if (saving) return
    const onKey = (e: KeyboardEvent) => {
      const d = navArrow(e)
      if (d) setAt((a) => Math.min(total, Math.max(0, a + d)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total, saving])

  // La última jugada, siempre a la vista en la planilla.
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-current]')
    if (el && list.current) list.current.scrollTop = el.offsetTop - list.current.offsetTop - list.current.clientHeight / 2
  }, [at])

  const change = (next: Draft, to: number, gone = 0) => {
    setUndo([...undo, { draft, at }])
    setDraft(next)
    setAt(to)
    setLost(gone)
  }
  const onMove = (uci: string) => {
    const m = playUci(new Chess(fens[at]), uci)
    if (!m) return
    if (moves[at] === m.san) return setAt(at + 1)
    const r = setMove(start, moves, at, m.san)
    change({ ...draft, moves: r.moves }, at + 1, r.lost)
  }
  const last = undo.at(-1)
  const pairs = Array.from({ length: Math.ceil(total / 2) }, (_, i) => i)

  return (
    <div className="space-y-3" data-testid="record-page">
      <ScreenTitle icon="book" color="var(--color-analysis)" title={t('Apuntar una partida')} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
        <div className="space-y-2 md:w-[clamp(300px,calc(100dvh-245px),min(560px,55vw))]">
          <Board fen={fens[at]} orientation={flip ? 'black' : 'white'} movable={badRow ? 'none' : 'both'} onMove={onMove} lastMove={at ? lastMove(fens[at - 1], moves[at - 1]) : undefined} />
          <div className="flex gap-2">
            <button className="btn flex-1 px-1" onClick={() => setAt(0)} disabled={!at} aria-label={t('Primera posición')}><Icon name="first" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setAt(at - 1)} disabled={!at} aria-label={t('Jugada anterior')}><Icon name="prev" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setAt(at + 1)} disabled={at === total} aria-label={t('Jugada siguiente')}><Icon name="next" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setAt(total)} disabled={at === total} aria-label={t('Última posición')}><Icon name="last" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => setFlip(!flip)} aria-label={t('Girar el tablero')}><Icon name="refresh" size={20} /></button>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          {!total ? (
            <>
              <p className="text-sm text-gray-300">{t('Pasa aquí las jugadas de tu planilla: mueve las piezas de los dos.')}</p>
              <VariantPicker label={t('Modalidad')} v960={!!row} onChange={(v) => setDraft({ moves: [], ...(v && { row: row ?? USUAL }) })} />
              {row && <RowPicker row={row} bad={badRow} onChange={(r) => setDraft({ moves: [], row: r })} />}
            </>
          ) : (
            <>
              <ol ref={list} className="grid max-h-44 grid-cols-2 gap-x-3 gap-y-0.5 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm" aria-label={t('Jugadas')}>
                {pairs.map((i) => (
                  <li key={i} className="flex min-w-0 items-center gap-1">
                    <span className="w-7 shrink-0 text-right text-gray-400">{i + 1}.</span>
                    {[i * 2, i * 2 + 1].map(
                      (p) =>
                        moves[p] && (
                          <button key={p} className={`min-h-8 rounded-lg px-1.5 font-semibold ${at === p + 1 ? 'bg-gray-600 text-gray-100' : 'hover:bg-gray-700'}`} aria-current={at === p + 1 ? 'step' : undefined} onClick={() => setAt(p + 1)}>
                            {localSan(moves[p])}
                          </button>
                        ),
                    )}
                  </li>
                ))}
              </ol>
              {lost > 0 && <p role="status" className="text-sm font-semibold text-coral">{t('Se han quitado {n} jugadas que ya no encajaban. Puedes deshacerlo.', { n: lost })}</p>}
              <p className="text-sm text-gray-400">{t('¿Un error al apuntar? Vuelve a esa posición y mueve la buena: el resto se conserva.')}</p>
            </>
          )}
          <button
            className="btn w-full"
            disabled={!last && !total}
            onClick={() => {
              // Un borrador recuperado no tiene pasado: se quita la última jugada.
              const back = last ?? { draft: { ...draft, moves: moves.slice(0, -1) }, at: total - 1 }
              setUndo(undo.slice(0, -1))
              setDraft(back.draft)
              setAt(back.at)
              setLost(0)
            }}
          >
            <Icon name="back" size={18} /> {t('Deshacer')}
          </button>
          <GameButton icon="book" className="w-full" disabled={!total} onClick={() => setSaving(true)}>{t('Guardar la partida')}</GameButton>
        </div>
      </div>
      {saving && (
        <SaveGame
          moves={moves}
          startFen={start}
          v960={!!row}
          onClose={() => setSaving(false)}
          onSaved={(id) => {
            localStorage.removeItem(DRAFT)
            onSaved(id)
          }}
        />
      )}
    </div>
  )
}

function lastMove(fen: string, san: string): string {
  const m = new Chess(fen).move(san)
  return m.from + m.to
}

/** Primera fila de una partida de 960: se tocan dos piezas y se cambian de sitio. */
function RowPicker({ row, bad, onChange }: { row: string; bad: boolean; onChange: (row: string) => void }) {
  const [from, setFrom] = useState<number | null>(null)
  const tap = (i: number) => {
    if (from === null) return setFrom(i)
    const next = [...row]
    ;[next[from], next[i]] = [next[i], next[from]]
    setFrom(null)
    if (from !== i) onChange(next.join(''))
  }
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-bold">{t('¿Cómo estaban las piezas blancas?')}</p>
      <div className="grid grid-cols-8 overflow-hidden rounded-[10px]" role="group" aria-label={t('Primera fila')}>
        {[...row].map((p, i) => (
          <button
            key={i}
            type="button"
            className={`grid aspect-square min-h-10 w-full place-items-center ${i % 2 ? 'bg-[var(--board-light)]' : 'bg-[var(--board-dark)]'} ${from === i ? 'ring-4 ring-inset ring-brand' : ''}`}
            aria-pressed={from === i}
            aria-label={`${'abcdefgh'[i]}1: ${pieceName(p.toLowerCase())}`}
            onClick={() => tap(i)}
          >
            <PieceImg piece={`w${p}`} size={34} />
          </button>
        ))}
      </div>
      {bad ? (
        <p role="status" className="text-sm font-semibold text-coral">{t('Los alfiles van en colores distintos y el rey, entre las dos torres.')}</p>
      ) : (
        <p className="text-sm text-gray-400">{t('Toca dos piezas para cambiarlas de sitio.')}</p>
      )}
    </div>
  )
}
