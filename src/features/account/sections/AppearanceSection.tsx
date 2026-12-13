import { useState } from 'react'
import { KEY as ONBOARDING_KEY } from '../../onboarding/state'
import Icon, { type IconName } from '../../../ui/Icon'
import { getBoardTheme, setBoardTheme, setThemePref, useThemePref, type BoardTheme, type ThemePref } from '../../../ui/theme'
import { moveSound, setSoundEnabled, soundEnabled } from '../../../ui/sound'
import MiniBoard from '../../board/MiniBoard'
import { box } from './styles'

const THEMES: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Como el sistema', icon: 'contrast' },
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'dark', label: 'Oscuro', icon: 'moon' },
]

const BOARDS: { id: BoardTheme; label: string; light: string; dark: string }[] = [
  { id: 'slate', label: 'Pizarra', light: '#e9eaf1', dark: '#8796c4' },
  { id: 'wood', label: 'Madera', light: '#edd6b0', dark: '#a97a52' },
  { id: 'sea', label: 'Mar', light: '#e3f0ee', dark: '#5f9ea0' },
]

/** Apariencia: tema, colores del tablero, sonido y repetir la introducción. */
export default function AppearanceSection() {
  const pref = useThemePref()
  const [board, setBoard] = useState(getBoardTheme)
  const [sound, setSound] = useState(soundEnabled)
  return (
    <section className={box}>
      <h2 className="text-lg">Apariencia</h2>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tema">
        {THEMES.map((t) => (
          <button key={t.id} role="radio" aria-checked={pref === t.id} className="chip" onClick={() => setThemePref(t.id)}>
            <Icon name={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </div>
      <h3 className="font-semibold">Tablero</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colores del tablero">
        {BOARDS.map((b) => (
          <button
            key={b.id}
            role="radio"
            aria-checked={board === b.id}
            className={`flex flex-col items-center gap-1 rounded-[14px] border-2 p-2 text-sm font-bold ${board === b.id ? 'border-brand bg-brand-soft' : 'border-gray-700'}`}
            onClick={() => {
              setBoardTheme(b.id)
              setBoard(b.id)
            }}
          >
            <span style={{ '--board-light': b.light, '--board-dark': b.dark } as React.CSSProperties}>
              <MiniBoard fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w" size={80} />
            </span>
            {b.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 font-semibold">
        <input
          type="checkbox"
          className="h-5 w-5 accent-[var(--color-brand)]"
          checked={sound}
          onChange={(e) => {
            setSoundEnabled(e.target.checked)
            setSound(e.target.checked)
            moveSound()
          }}
        />
        Sonido de las jugadas
      </label>
      <button
        className="block text-left text-sm font-semibold text-brand underline-offset-4 hover:underline"
        onClick={() => {
          localStorage.removeItem(ONBOARDING_KEY)
          location.reload()
        }}
      >
        Repetir la introducción (nivel, cuentas, repertorio y objetivo)
      </button>
    </section>
  )
}
