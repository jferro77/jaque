import Coach from './Coach'
import RichIcon from './RichIcon'
import { setTheme, THEMES, useTheme, type ThemeId } from './theme'
import { juice } from './juice'
import { t } from '../i18n'

/** Cómo se ve cada tema en miniatura (colores fijos: la vista previa no depende del tema actual). */
const LOOK: Record<ThemeId, { name: string; tag: string; bg: string; card: string; ink: string; mute: string; line: string; pri: string; priInk: string; font: string; display: string; sq: [string, string] }> = {
  arcade: {
    name: t('Arcade neón'),
    tag: t('Oscuro, con neón y brillo'),
    bg: 'radial-gradient(120% 60% at 50% 0%, #24124a 0%, transparent 60%), #07060f',
    card: 'linear-gradient(160deg, #16132b, #0d0b1a)',
    ink: '#f3f1ff',
    mute: '#8d88b5',
    line: '#2a2645',
    pri: 'linear-gradient(180deg, #f0ffa6 0%, #d4ff4a 38%, #c6f432 55%, #97c214 100%)',
    priInk: '#0b0a14',
    font: "'Inter Variable', sans-serif",
    display: "'Chakra Petch', sans-serif",
    sq: ['#9a90d6', '#5e549e'],
  },
  cuaderno: {
    name: t('Cuaderno'),
    tag: t('Papel claro, tinta y acuarela'),
    bg: '#f5ead6',
    card: '#fffaf0',
    ink: '#3b2a1f',
    mute: '#74604f',
    line: '#3b2a1f',
    pri: '#e5643a',
    priInk: '#fff',
    font: "'Nunito Variable', sans-serif",
    display: "'Fraunces Variable', serif",
    sq: ['#f8e7c5', '#c79a62'],
  },
}

/** Pantalla de juego en miniatura con los colores, letra, botón, iconos y entrenador del tema. */
function Preview({ id }: { id: ThemeId }) {
  const L = LOOK[id]
  const paper = id === 'cuaderno'
  return (
    <div className="relative flex h-[200px] w-full flex-col gap-2 overflow-hidden p-2.5 text-left" style={{ background: L.bg, color: L.ink, fontFamily: L.font }} aria-hidden="true">
      <div className="flex items-center justify-between text-[13px] font-bold">
        <span className="flex items-center gap-1">
          <RichIcon name="flame" color={paper ? '#e5643a' : '#ff8a3d'} size={18} theme={id} />7
        </span>
        <span className="flex items-center gap-1">
          <RichIcon name="bolt" color={paper ? '#f2b234' : '#ffd23f'} size={18} theme={id} />
          120
        </span>
      </div>
      <div
        className="flex items-center gap-2 p-2"
        style={{
          background: L.card,
          border: paper ? `2px solid ${L.line}` : `1px solid ${L.line}`,
          borderRadius: paper ? 14 : 10,
          boxShadow: paper ? `3px 3px 0 ${L.line}` : '0 0 18px -6px #a77bff',
        }}
      >
        <Coach who="vera" mood="acierto" size={40} frame={id} />
        <div className="min-w-0">
          <p className="text-[15px] leading-tight" style={{ fontFamily: L.display, fontWeight: 700, textTransform: paper ? 'none' : 'uppercase' }}>
            {t('¡Bien jugado!')}
          </p>
          <div className="mt-1 flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <RichIcon key={i} name="star" color={i < 2 ? (paper ? '#f2b234' : '#ffd23f') : paper ? '#cdb894' : '#3d3766'} size={16} theme={id} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid w-16 shrink-0 grid-cols-4 overflow-hidden" style={{ borderRadius: paper ? 6 : 3, border: paper ? `2px solid ${L.line}` : '1px solid #3d3766' }}>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="aspect-square" style={{ background: L.sq[(i + Math.floor(i / 4)) % 2] }} />
        ))}
      </div>
      <div
        className="mt-auto py-1.5 text-center text-[13px]"
        style={{
          background: L.pri,
          color: L.priInk,
          fontFamily: paper ? L.font : L.display,
          fontWeight: paper ? 900 : 700,
          textTransform: paper ? 'none' : 'uppercase',
          letterSpacing: paper ? 0 : '0.08em',
          borderRadius: paper ? 99 : 0,
          border: paper ? `2px solid ${L.line}` : 'none',
          boxShadow: paper ? `2px 3px 0 ${L.line}` : '0 0 12px #c6f43270',
          clipPath: paper ? undefined : 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
        }}
      >
        {t('Jugar')}
      </div>
    </div>
  )
}

/** Selector de tema con vista previa: bienvenida (primer arranque) y Ajustes › Apariencia. Cambia al momento. */
export default function ThemePicker({ compact = false }: { compact?: boolean }) {
  const theme = useTheme()
  return (
    <div className={`grid gap-3 ${compact ? 'grid-cols-2 max-w-sm' : 'grid-cols-2 max-w-md'}`} role="radiogroup" aria-label={t('Estilo de la app')}>
      {THEMES.map((id) => {
        const on = theme === id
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
            <Preview id={id} />
            <span className="flex items-center justify-between gap-2 bg-gray-800 px-3 py-2">
              <span className="min-w-0">
                <span className="block font-display text-[15px] font-bold leading-tight text-gray-50">{LOOK[id].name}</span>
                {!compact && <span className="block text-xs text-gray-400">{LOOK[id].tag}</span>}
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
  )
}
