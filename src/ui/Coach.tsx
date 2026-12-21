import { useId, useSyncExternalStore, type ReactNode } from 'react'
import { useCoach, type CoachId, type CoachMood } from './coachPrefs'
import { useTheme, type ThemeId } from './theme'
import { useEquipped } from './cosmetics'
import { AVATARS } from './coach/avatars'

/*
 * Entrenadores de Jaque (rediseño dic. 2026). Los retratos son «Avataaars» de Pablo Stanley (https://avataaars.com/,
 * libres para uso personal y comercial), montados con DiceBear y generados por `scripts/build-art.ts` en
 * `coach/avatars.ts`: un retrato por entrenador y gesto (ojos, cejas y boca). Aquí se les pone el marco del tema, la
 * mano de cada gesto, los atuendos de la vitrina y los efectos (confeti, gota de sudor). Créditos en Acerca de.
 * - Vera: media melena oscura, gafas redondas, americana verde azulado.
 * - Marco: pelo cano con raya, barba, americana marrón sobre jersey.
 * - Alex: afro, gafas de pasta, sudadera naranja con capucha.
 */

type Persona = {
  skin: string
  shade: string
  cloth: string
  bg: string
  /** Desplazamiento vertical de los sombreros (Alex tiene el pelo alto). */
  hatY: number
}

const PERSONAS: Record<CoachId, Persona> = {
  vera: { skin: '#ffdbb4', shade: '#e8b98f', cloth: '#0f8079', bg: '#22d3ee', hatY: 0 },
  marco: { skin: '#d08b5b', shade: '#ae6d40', cloth: '#7d4b2a', bg: '#a78bfa', hatY: 1 },
  alex: { skin: '#ae5d29', shade: '#8d4a1f', cloth: '#ee6418', bg: '#ffb020', hatY: -9 },
}

/** Mano: puño redondeado con nudillos, dedos sueltos según el gesto. Manga del color de la ropa. */
function Hand({ mood, p, ol, olw }: { mood: CoachMood; p: Persona; ol: string; olw: number }) {
  const s = { fill: p.skin, stroke: ol, strokeWidth: olw, strokeLinejoin: 'round' as const }
  const crease = (d: string) => <path d={d} stroke={p.shade} strokeWidth="1.1" strokeLinecap="round" fill="none" />
  const sleeve = (d: string) => <path d={d} fill={p.cloth} stroke={ol} strokeWidth={olw} strokeLinejoin="round" />
  const fist = (x: number, y: number) => (
    <>
      <rect x={x} y={y} width="15" height="13.5" rx="5.2" {...s} />
      {crease(`M${x + 4} ${y + 1.5}v3.4M${x + 7.5} ${y + 1.2}v3.6M${x + 11} ${y + 1.5}v3.4`)}
      <path d={`M${x + 9} ${y + 13}Q${x + 13.5} ${y + 12.4} ${x + 14.5} ${y + 8.5}`} fill={p.shade} opacity="0.45" />
    </>
  )
  switch (mood) {
    case 'piensa': // índice en la barbilla
      return (
        <g>
          {sleeve('M62 84L76 82L82 100H60Z')}
          {fist(57, 72)}
          <rect x="53.4" y="63" width="5.4" height="13.5" rx="2.7" transform="rotate(-28 56.1 69.7)" {...s} />
        </g>
      )
    case 'pista': // índice arriba, con chispa
      return (
        <g>
          {sleeve('M70 78L85 76L90 100H68Z')}
          <rect x="74.6" y="47" width="5.6" height="20" rx="2.8" {...s} />
          {fist(70, 63)}
          <path d="M71 68.5Q75.5 66.6 79.5 69" stroke={ol} strokeWidth={olw * 0.8} fill="none" strokeLinecap="round" />
          <path d="M85 38l1.2 3.2 3.3 1.2-3.3 1.2L85 47l-1.2-3.4-3.3-1.2 3.3-1.2Z" fill="#ffd23f" stroke={ol} strokeWidth={olw * 0.6} strokeLinejoin="round" />
        </g>
      )
    case 'acierto': // pulgar arriba
      return (
        <g>
          {sleeve('M70 80L85 78L90 100H68Z')}
          <rect x="70.6" y="52" width="6.2" height="16" rx="3.1" {...s} />
          {fist(70, 65)}
        </g>
      )
    case 'celebra': // puño en alto
      return (
        <g>
          {sleeve('M71 58L86 57L92 100H68Z')}
          {fist(71, 45)}
        </g>
      )
    case 'anima': // puño al pecho
      return (
        <g>
          {sleeve('M62 86L76 83L80 100H58Z')}
          {fist(56, 75)}
        </g>
      )
    case 'corrige': // palma abierta, «tranquilo»
    case 'explica': {
      const y = mood === 'corrige' ? 66 : 61
      return (
        <g>
          {sleeve(`M70 ${y + 15}L86 ${y + 13}L90 100H68Z`)}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={71 + i * 3.7} y={y + (i === 0 || i === 3 ? 2.2 : 0)} width="3.6" height="11" rx="1.8" {...s} />
          ))}
          <rect x="69.6" y={y + 6} width="16.4" height="13" rx="5.4" {...s} />
          <rect x="64.4" y={y + 9.4} width="9" height="4.8" rx="2.4" transform={`rotate(-24 68.9 ${y + 11.8})`} {...s} />
          {crease(`M74 ${y + 12}q4 1.6 8 0`)}
        </g>
      )
    }
    default:
      return null
  }
}

/** Diversión F7: atuendos del entrenador (desbloqueables de tipo `coach`), dibujados sobre el retrato. */
function Accessory({ acc, p, ol }: { acc: string; p: Persona; ol: string }) {
  const hat = (g: ReactNode) => <g transform={`translate(0 ${p.hatY})`}>{g}</g>
  if (acc === 'bow')
    return (
      <g stroke={ol} strokeWidth="0.9" strokeLinejoin="round">
        <path d="M48 73.5L40.4 69V78ZM48 73.5L55.6 69V78Z" fill="#e5364f" />
        <circle cx="48" cy="73.5" r="2.3" fill="#b81f37" />
      </g>
    )
  if (acc === 'party')
    return hat(
      <g stroke={ol} strokeWidth="0.9" strokeLinejoin="round">
        <path d="M39 19.5L51.4 4.5L58.6 18.4Q48 23.4 39 19.5Z" fill="#22b8e0" />
        <path d="M44 13.4L54.8 11.2M41.4 16.9L57.2 15" stroke="#ffd23f" strokeWidth="2.2" />
        <circle cx="51.4" cy="4.5" r="3.2" fill="#ff4d94" />
      </g>,
    )
  if (acc === 'grad')
    return hat(
      <g stroke={ol} strokeWidth="0.9" strokeLinejoin="round">
        <path d="M38 14.5V21Q48 25.5 58 21V14.5Z" fill="#2d2840" />
        <path d="M29 13.5L48 6L67 13.5L48 21Z" fill="#3b3456" />
        <path d="M48 13.5L63 15.5V24" stroke="#ffd23f" strokeWidth="1.4" fill="none" />
        <circle cx="63" cy="25" r="1.8" fill="#ffd23f" />
      </g>,
    )
  if (acc === 'medal')
    return (
      <g stroke={ol} strokeWidth="0.8" strokeLinejoin="round">
        <path d="M60 74L63.6 82L67.2 74Z" fill="#2f7fd6" />
        <circle cx="63.6" cy="85.6" r="4.8" fill="#f2c230" />
        <path d="M63.6 82.9l.9 1.9 2 .2-1.5 1.3.5 2-1.9-1.1-1.9 1.1.5-2-1.5-1.3 2-.2Z" fill="#fff6c8" strokeWidth="0.5" />
      </g>
    )
  if (acc === 'crown')
    return hat(
      <g stroke="#8a5a08" strokeWidth="1" strokeLinejoin="round">
        <path d="M37 21L37.5 8.5L43 14.8L48 5.5L53 14.8L58.5 8.5L59 21Q48 23.6 37 21Z" fill="#f2c230" />
        <circle cx="48" cy="17" r="1.9" fill="#e5364f" />
        <circle cx="41.8" cy="18" r="1.3" fill="#2f7fd6" />
        <circle cx="54.2" cy="18" r="1.3" fill="#1f9d63" />
      </g>,
    )
  return null
}

/** Color del aro/estado según el gesto: lima/verde al acertar, magenta al corregir, el del personaje si no. */
function ringColor(mood: CoachMood, paper: boolean, own: string) {
  if (mood === 'corrige') return paper ? '#c74b7b' : '#ff3d9a'
  if (mood === 'acierto' || mood === 'celebra') return paper ? '#3f8a5f' : '#c6f432'
  return paper ? '#f2b234' : own
}

/**
 * Entrenador de Jaque. `mood` decide el gesto según la función de la pantalla:
 * explica · piensa (cálculo) · acierto · corrige (fallo) · pista · celebra (logro) · anima (racha en riesgo).
 * El personaje lo elige el usuario en Ajustes; `who` lo fija (p. ej. en el selector).
 * Va dentro del marco del tema: Arcade (fondo con rejilla, aro de neón con arcos y piloto) o Cuaderno (disco de papel
 * con contorno de tinta, costura y sombra desplazada). El aro y el piloto cambian de color con el gesto.
 */
type Mode = 'light' | 'dark'

/** Modo claro/oscuro de la página (`<html data-mode>`); sin él, el propio del tema. */
function subscribeMode(cb: () => void) {
  if (typeof MutationObserver !== 'function') return () => {}
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-theme'] })
  return () => mo.disconnect()
}
const readMode = (): Mode | null => {
  const m = typeof document === 'undefined' ? null : document.documentElement.dataset.mode
  return m === 'light' || m === 'dark' ? m : null
}
function usePageMode(): Mode | null {
  return useSyncExternalStore(subscribeMode, readMode, () => null)
}

export default function Coach({
  mood = 'explica',
  size = 48,
  who,
  frame,
  mode,
  acc,
  className = '',
}: {
  mood?: CoachMood
  size?: number
  who?: CoachId
  /** Fuerza el marco de un tema (vista previa). */
  frame?: ThemeId
  /** Fuerza el modo claro/oscuro del marco (vista previa); por defecto, el actual. */
  mode?: Mode
  /** Atuendo (vista previa); por defecto, el equipado en la vitrina. */
  acc?: string
  className?: string
}) {
  const worn = useEquipped('coach')
  const chosen = useCoach()
  const theme = useTheme()
  const paper = (frame ?? theme) === 'cuaderno'
  const page = usePageMode()
  /** Arcade claro: pantalla lavanda; Cuaderno oscuro: disco de papel oscuro con contorno de tiza. */
  const dark = (mode ?? (frame ? null : page) ?? (paper ? 'light' : 'dark')) === 'dark'
  const id = who ?? chosen
  const p = PERSONAS[id]
  const uid = useId().replace(/:/g, '')
  const ring = ringColor(mood, paper, p.bg)
  const lineInk = paper && dark ? '#e6d8bf' : '#3b2a1f'
  const ol = paper ? lineInk : '#140f24'
  const olw = paper ? 1.4 : 1
  return (
    <svg viewBox="-4 -4 104 104" width={size} height={size} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true" data-mood={mood} data-coach={id} data-frame={paper ? 'cuaderno' : 'arcade'}>
      <defs>
        <clipPath id={`${uid}c`}>
          <circle cx="48" cy="48" r="44" />
        </clipPath>
        <radialGradient id={`${uid}b`} cx="0.5" cy="0.4" r="0.66">
          {paper ? (
            <>
              <stop offset="0" stopColor={p.bg} stopOpacity="0.35" />
              <stop offset="1" stopColor={p.bg} stopOpacity="0.8" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor={p.bg} stopOpacity="0.75" />
              <stop offset="0.6" stopColor={dark ? '#1a1035' : '#e4ddff'} />
              <stop offset="1" stopColor={dark ? '#07060f' : '#cdc3f6'} />
            </>
          )}
        </radialGradient>
        {!paper && (
          <>
            <pattern id={`${uid}g`} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M8 0H0V8" fill="none" stroke={dark ? '#ffffff' : '#5b3fd0'} strokeOpacity={dark ? 0.07 : 0.12} strokeWidth="0.6" />
            </pattern>
            <filter id={`${uid}f`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={`${uid}r`} x="-10%" y="-10%" width="120%" height="120%">
              {/* Luz de neón de contorno: cian por la izquierda, magenta por la derecha. */}
              <feMorphology in="SourceAlpha" operator="dilate" radius="1.2" result="d" />
              <feComposite in="d" in2="SourceAlpha" operator="out" result="edge" />
              <feOffset in="edge" dx="-0.8" result="l" />
              <feFlood floodColor="#22e0ff" floodOpacity="0.9" />
              <feComposite in2="l" operator="in" result="cy" />
              <feOffset in="edge" dx="0.8" result="r" />
              <feFlood floodColor="#ff3d9a" floodOpacity="0.8" />
              <feComposite in2="r" operator="in" result="mg" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="cy" />
                <feMergeNode in="mg" />
              </feMerge>
            </filter>
          </>
        )}
      </defs>
      {paper && (
        <>
          <circle cx="50.5" cy="51" r="46.5" fill={dark ? '#0b0806' : '#3b2a1f'} />
          <circle cx="48" cy="48" r="46" fill={dark ? '#2a231c' : '#fffaf0'} />
        </>
      )}
      <circle cx="48" cy="48" r="44" fill={`url(#${uid}b)`} />
      {!paper && <circle cx="48" cy="48" r="44" fill={`url(#${uid}g)`} />}
      {paper && <path d="M14 30A38 38 0 0 1 30 12" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" fill="none" />}
      <g clipPath={`url(#${uid}c)`}>
        <g filter={paper ? undefined : `url(#${uid}r)`}>
          <svg x="0" y="3" width="96" height="96" viewBox="0 0 280 280" dangerouslySetInnerHTML={{ __html: AVATARS[id][mood] }} />
        </g>
        {mood === 'corrige' && <path d="M68.4 26.4Q71.4 31 71.4 33A3 3 0 0 1 65.4 33Q65.4 31 68.4 26.4Z" fill="#9fe3ff" stroke={ol} strokeWidth={olw * 0.8} />}
        <Hand mood={mood} p={p} ol={ol} olw={olw} />
        <Accessory acc={acc ?? worn} p={p} ol={ol} />
        {mood === 'celebra' && (
          <g stroke={ol} strokeWidth="0.6">
            <rect x="15" y="20" width="4.4" height="4.4" rx="1" fill="#c6f432" transform="rotate(25 17 22)" />
            <circle cx="77" cy="18" r="2.4" fill="#ff4d94" />
            <rect x="11" y="38" width="4" height="4" rx="1" fill="#22d3ee" transform="rotate(-15 13 40)" />
            <circle cx="24" cy="11" r="1.9" fill="#ffb020" />
            <path d="M84 30l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1Z" fill="#ffd23f" />
          </g>
        )}
        {mood === 'corrige' && <rect x="4" y="4" width="88" height="88" fill={paper ? '#c74b7b' : '#ff3d9a'} opacity="0.08" />}
      </g>
      {paper ? (
        <g>
          <circle cx="48" cy="48" r="44.5" stroke={lineInk} strokeWidth="3" fill="none" />
          <circle cx="48" cy="48" r="40.5" stroke="#fffaf0" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="3 3" fill="none" />
          <circle cx="83" cy="83" r="7" fill={ring} stroke={lineInk} strokeWidth="2.2" />
          <circle cx="81" cy="81" r="1.8" fill="#fff" opacity="0.7" />
        </g>
      ) : (
        <g>
          <g filter={`url(#${uid}f)`} fill="none" stroke={ring}>
            <circle cx="48" cy="48" r="45.5" strokeWidth="2.2" />
            <path d="M48 -0.5A48.5 48.5 0 0 1 82.3 13.7" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M13.7 82.3A48.5 48.5 0 0 1 -0.5 48" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <circle cx="48" cy="48" r="45.5" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.6" fill="none" />
          <circle cx="84" cy="84" r="6" fill="#0b0a14" stroke={ring} strokeWidth="1.6" />
          <circle cx="84" cy="84" r="2.6" fill={ring} filter={`url(#${uid}f)`} />
        </g>
      )}
    </svg>
  )
}
