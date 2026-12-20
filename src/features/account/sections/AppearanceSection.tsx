import { useState } from 'react'
import { KEY as ONBOARDING_KEY } from '../../onboarding/state'
import Icon, { type IconName } from '../../../ui/Icon'
import { getBoardTheme, setBoardTheme, setThemePref, useThemePref, type BoardTheme, type ThemePref } from '../../../ui/theme'
import { moveSound, setSoundEnabled, soundEnabled } from '../../../ui/sound'
import MiniBoard from '../../board/MiniBoard'
import Coach from '../../../ui/Coach'
import { COACHES, setCoach, useCoach } from '../../../ui/coachPrefs'
import { box } from './styles'
import { getLang, LANGS, t } from '../../../i18n'
import { setLang } from '../../../i18n/prefs'
import { SectionHead } from '../../../ui/kit'
import { setSpeakMoves, speak, useSpeakMoves, useVoiceAvailable } from '../../../ui/speech'
import { spokenMove } from '../../../lib/chess'

const THEMES: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: 'system', label: t('Como el sistema'), icon: 'contrast' },
  { id: 'light', label: t('Claro'), icon: 'sun' },
  { id: 'dark', label: t('Oscuro'), icon: 'moon' },
]

const BOARDS: { id: BoardTheme; label: string; light: string; dark: string }[] = [
  { id: 'night', label: t('Nocturno'), light: '#ebe7f6', dark: '#9284cb' },
  { id: 'slate', label: t('Pizarra'), light: '#e9eaf1', dark: '#8796c4' },
  { id: 'wood', label: t('Madera'), light: '#edd6b0', dark: '#a97a52' },
  { id: 'sea', label: t('Mar'), light: '#e3f0ee', dark: '#5f9ea0' },
]

/** Apariencia: idioma, tema, colores del tablero, sonido y repetir la introducción. */
export default function AppearanceSection() {
  const pref = useThemePref()
  const lang = getLang()
  const [board, setBoard] = useState(getBoardTheme)
  const [sound, setSound] = useState(soundEnabled)
  const coach = useCoach()
  const voice = useVoiceAvailable()
  const speakMoves = useSpeakMoves()
  return (
    <section className={box}>
      <SectionHead icon="contrast" color="var(--color-calc)">{t('Apariencia')}</SectionHead>
      <h3 className="font-semibold">{t('Idioma')}</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Idioma')}>
        {LANGS.map((l) => (
          <button key={l.id} role="radio" aria-checked={lang === l.id} lang={l.id} className="chip" onClick={() => l.id !== lang && void setLang(l.id)}>
            {l.label}
          </button>
        ))}
      </div>
      <h3 className="font-semibold">{t('Tema')}</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Tema')}>
        {THEMES.map((t) => (
          <button key={t.id} role="radio" aria-checked={pref === t.id} className="chip" onClick={() => setThemePref(t.id)}>
            <Icon name={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </div>
      <h3 className="font-semibold">{t('Entrenador')}</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Entrenador')}>
        {COACHES.map((id) => (
          <button
            key={id}
            role="radio"
            aria-checked={coach === id}
            className={`flex flex-col items-center gap-1 rounded-[14px] border-2 p-2 text-sm font-bold capitalize ${coach === id ? 'border-brand bg-brand-soft' : 'border-gray-700'}`}
            onClick={() => setCoach(id)}
          >
            <Coach who={id} mood={coach === id ? 'acierto' : 'explica'} size={72} />
            {id}
          </button>
        ))}
      </div>
      <h3 className="font-semibold">{t('Tablero')}</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Colores del tablero')}>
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
        {t('Sonido de las jugadas')}
      </label>
      {voice && (
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[var(--color-brand)]"
            checked={speakMoves}
            onChange={(e) => {
              setSpeakMoves(e.target.checked)
              if (e.target.checked) speak(spokenMove('Nxe5'))
            }}
          />
          <Icon name="speaker" size={18} className="text-gray-400" />
          {t('Anunciar las jugadas en voz alta')}
        </label>
      )}
      <button
        className="block text-left text-sm font-semibold text-brand underline-offset-4 hover:underline"
        onClick={() => {
          localStorage.removeItem(ONBOARDING_KEY)
          location.reload()
        }}
      >
        Repetir la introducción (nivel, cuentas y objetivo)
      </button>
    </section>
  )
}
