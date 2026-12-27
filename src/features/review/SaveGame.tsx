import { useEffect, useId, useState } from 'react'
import { t } from '../../i18n'
import type { Color } from '../../lib/chess'
import type { ImportedGame } from '../../lib/db'
import { boardResult, handGame, positions, type HandResult } from '../../lib/handGame'
import { outcomeOf, opponentOf } from '../../lib/highlights'
import type { Clock } from '../../lib/pace'
import { endOf, type Tournament } from '../../lib/tournament'
import { addDays, dayKey } from '../../lib/xp'
import FormDialog from '../../ui/FormDialog'
import { GameButton } from '../../ui/game'
import Icon from '../../ui/Icon'
import MiniBoard from '../board/MiniBoard'
import { ClockPicker } from '../play/SpecPicker'
import { loadTournaments } from '../tournament/store'
import { saveOwn } from './pasteStore'
import { RESULT } from './result'

interface Props {
  /** SAN inglesa. */
  moves: string[]
  startFen: string
  v960: boolean
  /** La que se corrige. */
  old?: ImportedGame
  onClose: () => void
  onSaved: (id: string) => void
}

/** Torneos a mano como mucho: los últimos que han empezado. */
const CUPS = 4
/** Días tras acabar un torneo en los que lo normal es estar apuntando sus partidas. */
const JUST_OVER = 3

/** Guardar en «Tus partidas» una partida apuntada a mano (o corregir sus datos). */
export default function SaveGame(props: Props) {
  const [cups, setCups] = useState<Tournament[] | null>(null)
  useEffect(() => {
    const today = dayKey()
    loadTournaments().then((all) => setCups(all.filter((c) => c.date <= today).reverse().slice(0, CUPS)), () => setCups([]))
  }, [])
  return (
    <FormDialog title={props.old ? t('Datos de la partida') : t('Guardar la partida')} icon="book" onClose={props.onClose}>
      {cups ? <Form {...props} cups={cups} /> : <div className="h-64 animate-pulse" aria-busy="true" />}
    </FormDialog>
  )
}

function Form({ moves, startFen, v960, old, cups, onSaved }: Props & { cups: Tournament[] }) {
  const today = dayKey()
  /** El torneo que se está jugando, o el que acaba de terminar, va ya elegido. */
  const now = old ? undefined : cups.find((c) => addDays(endOf(c), JUST_OVER) >= today)
  const [fen] = useState(() => positions(startFen, moves).at(-1)!)
  const over = boardResult(fen)
  const [color, setColor] = useState<Color | null>(old?.userColor ?? null)
  const [picked, setPicked] = useState<HandResult | null>(() => {
    const o = old && outcomeOf(old)
    return !o || o === 'unknown' ? null : o
  })
  const [rival, setRival] = useState(() => (old ? opponentOf(old).name.replace(/^\?$/, '') : ''))
  const [day, setDay] = useState(old ? dayKey(old.playedAt) : now && endOf(now) < today ? endOf(now) : today)
  const [event, setEvent] = useState(old?.event ?? now?.name)
  const [clock, setClock] = useState<Clock | undefined | null>(old?.initialTime ? { minutes: old.initialTime / 60, increment: old.increment ?? 0 } : now?.clock)
  /** Un torneo pone su ritmo: el selector empieza de nuevo. */
  const [picker, setPicker] = useState(0)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const ids = useId()

  // Con mate o ahogado, el resultado ya está en el tablero.
  const result: HandResult | null = !over ? picked : over === 'draw' ? 'draw' : color && (over === color ? 'win' : 'loss')
  const badDay = !/^\d{4}-\d\d-\d\d$/.test(day) || day > today
  const ready = color && result && !badDay && clock !== null
  const choice = (on: boolean) => `flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-[12px] border-2 px-2 text-sm font-bold ${on ? 'border-brand bg-brand-soft' : 'border-gray-700 bg-gray-800'}`
  const field = 'mt-1 w-full min-w-0 rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2.5 text-base'
  const events = [...new Set([...(old?.event ? [old.event] : []), ...cups.map((c) => c.name)])]

  const save = async () => {
    if (!ready || busy) return
    setBusy(true)
    try {
      onSaved(await saveOwn(handGame({ moves, startFen, v960, userColor: color, rival, result, day, clock, event }, t('Tú'), old)))
    } catch (e) {
      console.warn('[jaque] guardar partida apuntada', e)
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <div className="flex items-center gap-3">
        <MiniBoard fen={fen} orientation={color ?? 'white'} size={96} />
        <div className="min-w-0 flex-1 space-y-1.5" role="radiogroup" aria-labelledby={`${ids}c`}>
          <p id={`${ids}c`} className="text-sm font-bold">{t('¿Con cuál jugabas?')}</p>
          <div className="grid grid-cols-2 gap-2">
            {(['white', 'black'] as const).map((c) => (
              <button key={c} type="button" role="radio" aria-checked={color === c} className={choice(color === c)} onClick={() => setColor(c)}>
                <span className={`h-4 w-4 shrink-0 rounded-full border border-gray-500 ${c === 'white' ? 'bg-white' : 'bg-black'}`} aria-hidden="true" />
                {c === 'white' ? t('Blancas') : t('Negras')}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400">{t('{n} jugadas', { n: Math.ceil(moves.length / 2) })}</p>
        </div>
      </div>
      <div className="space-y-1.5" role="radiogroup" aria-labelledby={`${ids}r`}>
        <p id={`${ids}r`} className="text-sm font-bold">{t('¿Cómo acabó?')}</p>
        <div className="grid grid-cols-3 gap-2">
          {(['win', 'draw', 'loss'] as const).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={result === r} disabled={!!over} className={`${choice(result === r)} disabled:cursor-default ${over && result !== r ? 'opacity-50' : ''}`} onClick={() => setPicked(r)}>
              {RESULT[r].label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label htmlFor={`${ids}n`} className="min-w-0 text-sm font-bold">
          {t('Rival')}
          <input id={`${ids}n`} className={field} maxLength={60} value={rival} onChange={(e) => setRival(e.target.value)} placeholder={t('Su nombre')} autoComplete="off" />
        </label>
        <label htmlFor={`${ids}d`} className="min-w-0 text-sm font-bold">
          {t('Día')}
          <input id={`${ids}d`} type="date" className={field} max={today} value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
      </div>
      {events.length > 0 && (
        <div className="space-y-1.5" role="group" aria-labelledby={`${ids}t`}>
          <p id={`${ids}t`} className="text-sm font-bold">{t('Torneo')}</p>
          <div className="flex flex-wrap gap-2">
            {events.map((name) => {
              const on = event === name
              return (
                <button
                  key={name}
                  type="button"
                  className="chip max-w-full"
                  aria-pressed={on}
                  onClick={() => {
                    setEvent(on ? undefined : name)
                    const cup = cups.find((c) => c.name === name)
                    if (on || !cup) return
                    if (day < cup.date || day > endOf(cup)) setDay(endOf(cup) < today ? endOf(cup) : today)
                    if (!cup.clock) return
                    setClock(cup.clock)
                    setPicker(picker + 1)
                  }}
                >
                  {on && <Icon name="check" size={16} />}
                  <span className="truncate">{name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
      <div className="space-y-1.5">
        <p className="text-sm font-bold">{t('Ritmo')}</p>
        <ClockPicker key={picker} label={t('Ritmo')} none={t('No lo sé')} clock={clock ?? undefined} onChange={setClock} />
      </div>
      {failed && <p role="alert" className="text-sm font-semibold text-coral">{t('No se pudo guardar. Inténtalo otra vez.')}</p>}
      <GameButton type="submit" icon="target" className="w-full" disabled={!ready || busy}>{old ? t('Guardar') : t('Guardar y analizar')}</GameButton>
    </form>
  )
}
