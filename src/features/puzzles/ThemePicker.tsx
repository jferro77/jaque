import { useState } from 'react'
import { themeMenu, themeName } from '../../lib/puzzles'
import Icon, { type IconName } from '../../ui/Icon'
import { pillarSoft } from '../lessons/look'
import { t } from '../../i18n'

/** Glifo y color de cada grupo de `themeMenu` (los nombres salen de `t()`, igual que en `lib/puzzles`). */
const GROUP_LOOK: Record<string, { icon: IconName; color: string }> = {
  [t('Más comunes')]: { icon: 'star', color: 'var(--color-brand)' },
  [t('Mates')]: { icon: 'crown', color: 'var(--color-tactics)' },
  [t('Tácticas')]: { icon: 'swords', color: 'var(--color-calc)' },
  [t('Finales')]: { icon: 'rook', color: 'var(--color-endgames)' },
  [t('Ataque y defensa')]: { icon: 'bolt', color: 'var(--color-strategy)' },
  [t('Fase de la partida')]: { icon: 'branches', color: 'var(--color-openings)' },
  [t('Mates con nombre')]: { icon: 'trophy', color: 'var(--color-analysis)' },
}
const OTHER = { icon: 'puzzles' as IconName, color: 'var(--color-gray-400)' }
const MIX = { icon: 'refresh' as IconName, color: 'var(--color-tactics)' }

/**
 * JQ-008: selector de tema de los puzzles con losetas de glifo por grupo (antes, un `<select>` de > 60 temas).
 * Tocar un grupo despliega sus temas como píldoras; «Mezcla» quita el tema.
 */
export default function ThemePicker({ themes, value, onPick }: { themes: [string, number][]; value: string; onPick: (theme: string) => void }) {
  const groups = themeMenu(themes)
  const current = groups.find((g) => g.themes.some(([id]) => id === value))?.name ?? ''
  const [open, setOpen] = useState<string | null>(null)
  const shown = groups.find((g) => g.name === open)

  const tile = (key: string, label: string, look: { icon: IconName; color: string }, on: boolean, onClick: () => void, expanded?: boolean) => (
    <button
      key={key}
      className="flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-[16px] px-1.5 py-2 text-center text-[13px] font-bold leading-tight transition-[background-color,transform] active:scale-[0.96]"
      style={on ? { background: look.color, color: 'var(--color-gray-900)' } : { background: pillarSoft(look.color, 12), boxShadow: `inset 0 0 0 ${expanded ? 2.5 : 1.5}px ${pillarSoft(look.color, expanded ? 80 : 30)}` }}
      aria-pressed={on}
      aria-expanded={expanded}
      onClick={onClick}
    >
      <span style={on ? undefined : { color: look.color }} aria-hidden="true">
        <Icon name={look.icon} size={24} />
      </span>
      <span className="line-clamp-2">{label}</span>
    </button>
  )

  return (
    <div className="space-y-2">
      <p className="eyebrow flex items-baseline gap-2">
        {t('Tema')}
        <span className="normal-case tracking-normal text-gray-100">{value ? themeName(value) : t('Mezcla')}</span>
      </p>
      <div className="grid grid-cols-4 gap-2" role="group" aria-label={t('Tema')}>
        {tile('mix', t('Mezcla'), MIX, !value, () => {
          setOpen(null)
          onPick('')
        })}
        {groups.map((g) =>
          tile(g.name, g.name, GROUP_LOOK[g.name] ?? OTHER, current === g.name && open !== g.name, () => setOpen(open === g.name ? null : g.name), open === g.name),
        )}
      </div>
      {shown && (
        <div className="flex animate-rise flex-wrap gap-1.5 rounded-[16px] bg-gray-800 p-2.5 shadow-[var(--shadow-card)]">
          {shown.themes.map(([id]) => {
            const on = id === value
            const color = (GROUP_LOOK[shown.name] ?? OTHER).color
            return (
              <button
                key={id}
                className="min-h-9 rounded-full px-3 text-[14px] font-semibold transition-transform active:scale-[0.96]"
                style={on ? { background: color, color: 'var(--color-gray-900)' } : { background: pillarSoft(color, 12), boxShadow: `inset 0 0 0 1.5px ${pillarSoft(color, 30)}` }}
                aria-pressed={on}
                onClick={() => {
                  setOpen(null)
                  onPick(id)
                }}
              >
                {themeName(id)}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
