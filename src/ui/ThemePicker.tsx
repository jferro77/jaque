import Coach from './Coach'
import RichIcon from './RichIcon'
import Icon from './Icon'
import { getModePref, MODE_PREFS, resolveMode, setModePref, setTheme, THEMES, useTheme, useThemeMode, type Mode, type ModePref, type ThemeId } from './theme'
import { juice } from './juice'
import { t } from '../i18n'

type Look = { bg: string; card: string; ink: string; mute: string; line: string; edge: string; pri: string; priInk: string; sq: [string, string]; flame: string; bolt: string; star: string; starOff: string; glow: string }
const ARCADE_PRI = 'linear-gradient(180deg, #f0ffa6 0%, #d4ff4a 38%, #c6f432 55%, #97c214 100%)'
/** Cómo se ve cada combinación de tema y modo en miniatura (colores fijos: no depende del tema actual). */
const LOOK: Record<ThemeId, Record<Mode, Look>> = {
  arcade: {
    dark: {
      bg: 'radial-gradient(120% 60% at 50% 0%, #24124a 0%, transparent 60%), #07060f',
      card: 'linear-gradient(160deg, #16132b, #0d0b1a)',
      ink: '#f3f1ff',
      mute: '#8d88b5',
      line: '#2a2645',
      edge: '#3d3766',
      pri: ARCADE_PRI,
      priInk: '#0b0a14',
      sq: ['#9a90d6', '#5e549e'],
      flame: '#ff8a3d',
      bolt: '#ffd23f',
      star: '#ffd23f',
      starOff: '#3d3766',
      glow: '#a77bff',
    },
    light: {
      bg: 'radial-gradient(120% 60% at 50% 0%, #d9ccff 0%, transparent 60%), #f3f1fb',
      card: 'linear-gradient(160deg, #ffffff, #f4f1ff)',
      ink: '#15122b',
      mute: '#524c7d',
      line: '#ddd7f3',
      edge: '#c4bbec',
      pri: ARCADE_PRI,
      priInk: '#0b0a14',
      sq: ['#bdb3f0', '#7769cf'],
      flame: '#bc4300',
      bolt: '#f5b800',
      star: '#f5b800',
      starOff: '#c2bce4',
      glow: '#a77bff',
    },
  },
  cuaderno: {
    light: {
      bg: '#f5ead6',
      card: '#fffaf0',
      ink: '#3b2a1f',
      mute: '#74604f',
      line: '#3b2a1f',
      edge: '#3b2a1f',
      pri: '#e5643a',
      priInk: '#fff',
      sq: ['#f8e7c5', '#c79a62'],
      flame: '#e5643a',
      bolt: '#f2b234',
      star: '#f2b234',
      starOff: '#cdb894',
      glow: '#3b2a1f',
    },
    dark: {
      bg: '#1d1813',
      card: '#2a231c',
      ink: '#f3e8d3',
      mute: '#bba98b',
      line: '#e6d8bf',
      edge: '#0b0806',
      pri: '#e5643a',
      priInk: '#fff',
      sq: ['#e8cf9f', '#a47546'],
      flame: '#ff8c4f',
      bolt: '#f2b234',
      star: '#f2b234',
      starOff: '#5d4e3e',
      glow: '#0b0806',
    },
  },
}
const NAME: Record<ThemeId, { name: string; font: string; display: string }> = {
  arcade: { name: t('Arcade neón'), font: "'Inter Variable', sans-serif", display: "'Chakra Petch', sans-serif" },
  cuaderno: { name: t('Cuaderno'), font: "'Nunito Variable', sans-serif", display: "'Fraunces Variable', serif" },
}
const TAG: Record<ThemeId, Record<Mode, string>> = {
  arcade: { dark: t('Oscuro, con neón y brillo'), light: t('Claro, con neón y brillo') },
  cuaderno: { light: t('Papel claro, tinta y acuarela'), dark: t('Papel oscuro, tiza y acuarela') },
}
const MODE_LABEL: Record<ModePref, { label: string; icon: 'sun' | 'moon' | 'contrast' }> = {
  light: { label: t('Claro'), icon: 'sun' },
  dark: { label: t('Oscuro'), icon: 'moon' },
  auto: { label: t('Automático'), icon: 'contrast' },
}

/** Pantalla de juego en miniatura con los colores, letra, botón, iconos y entrenador del tema en ese modo. */
function Preview({ id, mode }: { id: ThemeId; mode: Mode }) {
  const L = LOOK[id][mode]
  const N = NAME[id]
  const paper = id === 'cuaderno'
  return (
    <div className="relative flex h-[200px] w-full flex-col gap-2 overflow-hidden p-2.5 text-left" style={{ background: L.bg, color: L.ink, fontFamily: N.font }} data-preview={`${id}-${mode}`} aria-hidden="true">
      <div className="flex items-center justify-between text-[13px] font-bold">
        <span className="flex items-center gap-1">
          <RichIcon name="flame" color={L.flame} size={18} theme={id} />7
        </span>
        <span className="flex items-center gap-1">
          <RichIcon name="bolt" color={L.bolt} size={18} theme={id} />
          120
        </span>
      </div>
      <div
        className="flex items-center gap-2 p-2"
        style={{
          background: L.card,
          border: paper ? `2px solid ${L.line}` : `1px solid ${L.line}`,
          borderRadius: paper ? 14 : 10,
          boxShadow: paper ? `3px 3px 0 ${L.edge}` : `0 0 18px -6px ${L.glow}`,
        }}
      >
        <Coach who="vera" mood="acierto" size={40} frame={id} mode={mode} />
        <div className="min-w-0">
          <p className="text-[15px] leading-tight" style={{ fontFamily: N.display, fontWeight: 700, textTransform: paper ? 'none' : 'uppercase' }}>
            {t('¡Bien jugado!')}
          </p>
          <div className="mt-1 flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <RichIcon key={i} name="star" color={i < 2 ? L.star : L.starOff} size={16} theme={id} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid w-16 shrink-0 grid-cols-4 overflow-hidden" style={{ borderRadius: paper ? 6 : 3, border: paper ? `2px solid ${L.line}` : `1px solid ${L.edge}` }}>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="aspect-square" style={{ background: L.sq[(i + Math.floor(i / 4)) % 2] }} />
        ))}
      </div>
      <div
        className="mt-auto py-1.5 text-center text-[13px]"
        style={{
          background: L.pri,
          color: L.priInk,
          fontFamily: paper ? N.font : N.display,
          fontWeight: paper ? 900 : 700,
          textTransform: paper ? 'none' : 'uppercase',
          letterSpacing: paper ? 0 : '0.08em',
          borderRadius: paper ? 99 : 0,
          border: paper ? `2px solid ${L.line}` : 'none',
          boxShadow: paper ? `2px 3px 0 ${L.edge}` : '0 0 12px #c6f43270',
          clipPath: paper ? undefined : 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
        }}
      >
        {t('Jugar')}
      </div>
    </div>
  )
}

const systemDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches

/**
 * Selector de tema con vista previa: bienvenida (primer arranque) y Ajustes › Apariencia. Cambia al momento.
 * Debajo, el ajuste «Modo» (Claro / Oscuro / Automático): las vistas previas enseñan cada tema en el modo que
 * tendría, así que entre los dos controles se ven las 4 combinaciones. Sin modo elegido, cada tema en el suyo.
 */
export default function ThemePicker({ compact = false }: { compact?: boolean }) {
  const theme = useTheme()
  const { mode, pref } = useThemeMode()
  return (
    <div className={`grid gap-3 ${compact ? 'max-w-sm' : 'max-w-md'}`}>
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t('Estilo de la app')}>
        {THEMES.map((id) => {
          const on = theme === id
          // Lo que se vería al elegirlo: el tema activo en su modo actual; el otro, según el ajuste.
          const m = on ? mode : resolveMode(id, getModePref(), systemDark())
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`group overflow-hidden rounded-[16px] border-2 text-left transition-transform active:scale-[0.98] ${on ? 'border-brand ring-2 ring-brand/50' : 'border-gray-700 hover:border-gray-500'}`}
              onClick={(e) => {
                if (!on) setTheme(id)
                juice('tap', { el: e.currentTarget })
              }}
            >
              <Preview id={id} mode={m} />
              <span className="flex items-center justify-between gap-2 bg-gray-800 px-3 py-2">
                <span className="min-w-0">
                  <span className="block font-display text-[15px] font-bold leading-tight text-gray-50">{NAME[id].name}</span>
                  {!compact && <span className="block text-xs text-gray-400">{TAG[id][m]}</span>}
                </span>
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brand bg-brand text-on-brand' : 'border-gray-600'}`} aria-hidden="true">
                  {on && (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5 10 17 19 7" />
                    </svg>
                  )}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t('Modo')}>
        {MODE_PREFS.map((p) => {
          // Sin elegir, se marca el modo que se ve (el del tema).
          const on = pref ? pref === p : p === mode
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={on}
              className="chip min-w-0 justify-center gap-1 px-1.5 text-[13px]"
              onClick={(e) => {
                if (pref !== p) setModePref(p)
                juice('tap', { el: e.currentTarget })
              }}
            >
              <Icon name={MODE_LABEL[p].icon} size={16} className="shrink-0" />
              {MODE_LABEL[p].label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
