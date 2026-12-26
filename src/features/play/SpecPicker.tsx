import { useId, useState, type ReactNode } from 'react'
import { t } from '../../i18n'
import { clockId, clockName, clockOk, CLOCKS, MAX_INCREMENT, MAX_MINUTES, paceOf, type Clock, type Pace } from '../../lib/pace'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'

const PACE_NAME: Record<Pace, string> = { blitz: 'Blitz', rapid: t('Rápida'), long: t('Larga') }

function Tile({ on, onClick, children, className = '' }: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={`flex min-h-14 min-w-0 items-center justify-center rounded-[14px] border-2 px-1 py-1.5 text-center leading-tight ${on ? 'border-brand bg-brand-soft' : 'border-gray-700'} ${className}`} onClick={onClick}>
      {children}
    </button>
  )
}

/** Normal o 960. */
export function VariantPicker({ v960, onChange, label }: { v960: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={label}>
      {([false, true] as const).map((v) => (
        <Tile key={String(v)} on={v960 === v} onClick={() => onChange(v)} className="gap-2.5 font-bold">
          <RichIcon name={(v ? 'dice' : 'king') satisfies RichIconName} color={v ? 'var(--color-openings)' : 'var(--color-gold)'} size={30} />
          {v ? '960' : t('Normal')}
        </Tile>
      ))}
    </div>
  )
}

/** Ritmo: los más jugados a un toque, ninguno (`none` dice cómo se llama) u otro a mano. `null`: el de mano no vale. */
export function ClockPicker({ clock, none, label, onChange }: { clock: Clock | undefined; none: string; label: string; onChange: (c: Clock | undefined | null) => void }) {
  const id = clock && clockId(clock)
  const preset = CLOCKS.some((c) => clockId(c) === id)
  const [custom, setCustom] = useState(!!clock && !preset)
  const [text, setText] = useState({ minutes: String(clock?.minutes ?? 20), increment: String(clock?.increment ?? 0) })
  const ids = useId()
  const pick = (c: Clock | undefined) => {
    setCustom(false)
    onChange(c)
  }
  const write = (next: typeof text) => {
    setText(next)
    const c = { minutes: Number(next.minutes || NaN), increment: Number(next.increment || 0) }
    onChange(clockOk(c) ? c : null)
  }
  const field = 'mt-1 w-full rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2 text-base'
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={label}>
        <Tile on={!custom && !clock} onClick={() => pick(undefined)} className="text-sm font-bold">
          {none}
        </Tile>
        {CLOCKS.map((c) => (
          <Tile key={clockId(c)} on={!custom && id === clockId(c)} onClick={() => pick(c)} className="flex-col">
            <span className="figure text-base">{clockName(c)}</span>
            <span className="text-xs font-semibold text-gray-300">{PACE_NAME[paceOf(c)]}</span>
          </Tile>
        ))}
        <Tile
          on={custom}
          onClick={() => {
            setCustom(true)
            write(clock ? { minutes: String(clock.minutes), increment: String(clock.increment) } : text)
          }}
          className="text-sm font-bold"
        >
          {t('Otro')}
        </Tile>
      </div>
      {custom && (
        <div className="grid grid-cols-2 gap-2">
          <label htmlFor={`${ids}m`} className="text-sm font-bold">
            {t('Minutos')}
            <input id={`${ids}m`} type="number" inputMode="numeric" min={1} max={MAX_MINUTES} className={field} value={text.minutes} onChange={(e) => write({ ...text, minutes: e.target.value })} />
          </label>
          <label htmlFor={`${ids}i`} className="text-sm font-bold">
            {t('Segundos por jugada')}
            <input id={`${ids}i`} type="number" inputMode="numeric" min={0} max={MAX_INCREMENT} className={field} value={text.increment} onChange={(e) => write({ ...text, increment: e.target.value })} />
          </label>
        </div>
      )}
    </div>
  )
}
