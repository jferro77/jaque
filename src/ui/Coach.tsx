import { useId } from 'react'
import { useCoach, type CoachId, type CoachMood } from './coachPrefs'

type Persona = {
  skin: string
  shade: string
  hair: string
  hairHi: string
  brow: string
  iris: string
  lip: string
  cloth: string
  clothDark: string
  shirt: string
  bg: string
  glasses?: { kind: 'round' | 'rect'; frame: string }
  /** Pelo detrás de la cabeza (melena) y delante (flequillo/tupé). */
  hairBack?: string
  hairFront?: string
  curls?: [number, number, number][]
  hairLine?: string
  beard?: string
}

/** Tres entrenadores originales con el mismo esqueleto: retrato de busto, estilo ilustración editorial. */
const PERSONAS: Record<CoachId, Persona> = {
  vera: {
    skin: '#f0c3a0',
    shade: '#d99c78',
    hair: '#2b1e2f',
    hairHi: '#5a4061',
    brow: '#2b1e2f',
    iris: '#3f6f63',
    lip: '#b4505c',
    cloth: '#0f766e',
    clothDark: '#0b5952',
    shirt: '#f4f1ea',
    bg: '#22d3ee',
    glasses: { kind: 'round', frame: '#3b2a3f' },
    hairBack: 'M29 46C26 26 35 14 48 14C61 14 70 25 67 46L66 64C62 66 58 66 56 64L40 64C37 66 33 66 30 64Z',
    hairFront: 'M33 41C32 26 39 17.5 49 17.5C57.5 17.5 63.5 23.5 63.5 34C57 32.5 50.5 28.5 46 23.5C43.5 30 39 36 33 41Z',
    hairLine: 'M47 21C51 26 56 29.5 61 31',
  },
  marco: {
    skin: '#d6a07a',
    shade: '#b77e5a',
    hair: '#8e94a3',
    hairHi: '#c3c8d3',
    brow: '#5d6372',
    iris: '#4a3a2c',
    lip: '#9c4f4a',
    cloth: '#3730a3',
    clothDark: '#29247c',
    shirt: '#e8ecf5',
    bg: '#a78bfa',
    hairFront: 'M33 37C32 24 39 16.5 48 16.5C57.5 16.5 64 23 63 37C61.5 30 58 26 53 25.5C47 25.5 41 26 37 29.5C35 31.5 34 34 33 37Z',
    hairLine: 'M38 24C43 21 52 20.5 58 23.5',
    beard:
      'M34 47C34.5 57 40.5 63.5 48 63.5C55.5 63.5 61.5 57 62 47C60 52 57 54.5 53.5 54C51 52.6 45 52.6 42.5 54C39 54.5 36 52 34 47ZM42.5 53.6C45 51.8 51 51.8 53.5 53.6C51.5 52.9 44.5 52.9 42.5 53.6Z',
  },
  alex: {
    skin: '#a8714f',
    shade: '#8a5a3d',
    hair: '#1d1a22',
    hairHi: '#3c3645',
    brow: '#1d1a22',
    iris: '#2e2118',
    lip: '#7d3b37',
    cloth: '#ea580c',
    clothDark: '#b84408',
    shirt: '#1f1b2e',
    bg: '#ffb020',
    glasses: { kind: 'rect', frame: '#15131b' },
    curls: [
      [34, 33, 4.5], [33.5, 26, 5], [37.5, 20, 5.5], [43.5, 16, 6], [50.5, 15.5, 6], [57, 18.5, 5.5], [61.5, 24, 5], [62.5, 31, 4.5],
      [41, 22, 5], [48, 20, 5.5], [55, 22, 5],
    ],
  },
}

/** Cejas (subida y giro) y boca por expresión. */
const FACE: Record<CoachMood, { brow: [number, number, number, number]; mouth: 'smile' | 'grin' | 'open' | 'flat' | 'side' | 'firm'; look?: number; blush?: boolean }> = {
  explica: { brow: [0, 0, 0, 0], mouth: 'smile' },
  piensa: { brow: [0.5, 4, -1.5, -6], mouth: 'side', look: 1.1 },
  acierto: { brow: [-1.2, -4, -1.2, 4], mouth: 'grin', blush: true },
  corrige: { brow: [0.3, 9, 0.3, -9], mouth: 'flat' },
  pista: { brow: [-1.5, -5, 0, 0], mouth: 'smile', look: 0.9 },
  celebra: { brow: [-2, -4, -2, 4], mouth: 'open', blush: true },
  anima: { brow: [0.4, 6, 0.4, -6], mouth: 'firm' },
}

function Mouth({ kind, lip }: { kind: (typeof FACE)[CoachMood]['mouth']; lip: string }) {
  const line = { stroke: lip, strokeWidth: 1.9, strokeLinecap: 'round' as const, fill: 'none' }
  switch (kind) {
    case 'grin':
      return (
        <g>
          <path d="M42.5 54Q48 60 53.5 54Q48 55.6 42.5 54Z" fill="#5b2330" />
          <path d="M43.6 54.4Q48 55.9 52.4 54.4L52 55.4Q48 56.6 44 55.4Z" fill="#fff" />
          <path d="M42.5 54Q48 60 53.5 54" stroke={lip} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
      )
    case 'open':
      return (
        <g>
          <path d="M42 53.5Q48 63 54 53.5Q48 55 42 53.5Z" fill="#5b2330" />
          <path d="M43.2 54Q48 55.5 52.8 54L52.3 55.2Q48 56.5 43.7 55.2Z" fill="#fff" />
          <path d="M45 59.4Q48 58 51 59.4Q48 60.6 45 59.4Z" fill="#d9707c" />
        </g>
      )
    case 'flat':
      return <path d="M44 56.2Q48 55.4 52 56.2" {...line} />
    case 'side':
      return <path d="M44.5 56.3Q48 56.9 51.5 55" {...line} />
    case 'firm':
      return <path d="M43.5 55.3Q48 57.8 52.5 55.3" {...line} strokeWidth={2.2} />
    default:
      return <path d="M43 55Q48 58.2 53 55" {...line} />
  }
}

/** Gestos de mano según la expresión; sombreado con el tono oscuro de la piel. */
function Hand({ mood, p }: { mood: CoachMood; p: Persona }) {
  const s = { fill: p.skin, stroke: p.shade, strokeWidth: 1.1, strokeLinejoin: 'round' as const }
  const knuckles = (x: number, y: number) => <path d={`M${x + 3} ${y + 4}v3M${x + 6.5} ${y + 4}v3M${x + 10} ${y + 4}v3`} stroke={p.shade} strokeWidth="1" strokeLinecap="round" />
  const sleeve = (x: number, y: number) => <path d={`M${x - 2} ${y + 11}h18l2 20h-22Z`} fill={p.cloth} stroke={p.clothDark} strokeWidth="1" />
  switch (mood) {
    case 'piensa': // índice en la barbilla
      return (
        <g>
          {sleeve(55, 70)}
          <rect x="54" y="66" width="15" height="13" rx="5.5" {...s} />
          <rect x="51" y="57" width="5.2" height="13" rx="2.6" transform="rotate(-25 53.6 63.5)" {...s} />
          {knuckles(54, 66)}
        </g>
      )
    case 'pista': // índice levantado
      return (
        <g>
          {sleeve(70, 70)}
          <rect x="73.5" y="52" width="5.6" height="18" rx="2.8" {...s} />
          <rect x="70" y="64" width="15" height="13" rx="5.5" {...s} />
          {knuckles(70, 64)}
        </g>
      )
    case 'acierto': // pulgar arriba
      return (
        <g>
          {sleeve(70, 72)}
          <rect x="70.5" y="55" width="6" height="15" rx="3" {...s} />
          <rect x="70" y="65" width="15" height="13" rx="5.5" {...s} />
          {knuckles(70, 65)}
        </g>
      )
    case 'celebra': // puño en alto
      return (
        <g>
          <path d="M71 62l14 0l5 36h-22Z" fill={p.cloth} stroke={p.clothDark} strokeWidth="1" />
          <rect x="71" y="49" width="15" height="14" rx="5.5" {...s} />
          {knuckles(71, 49)}
        </g>
      )
    case 'anima': // puño al pecho
      return (
        <g>
          {sleeve(58, 76)}
          <rect x="57" y="74" width="15" height="13" rx="5.5" {...s} />
          {knuckles(57, 74)}
        </g>
      )
    case 'explica': // palma abierta
      return (
        <g>
          {sleeve(70, 74)}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={71 + i * 3.6} y={60 + (i === 0 || i === 3 ? 2 : 0)} width="3.4" height="11" rx="1.7" {...s} />
          ))}
          <rect x="69.5" y="67" width="16" height="13" rx="5.5" {...s} />
          <rect x="64" y="70" width="9" height="4.6" rx="2.3" transform="rotate(-20 68.5 72.3)" {...s} />
        </g>
      )
    default:
      return null
  }
}

/**
 * Entrenador de Jaque. `mood` decide el gesto según la función de la pantalla:
 * explica · piensa (cálculo) · acierto · corrige (fallo) · pista · celebra (logro) · anima (racha en riesgo).
 * El personaje lo elige el usuario en Ajustes; `who` lo fija (p. ej. en el selector).
 */
export default function Coach({ mood = 'explica', size = 48, who, className = '' }: { mood?: CoachMood; size?: number; who?: CoachId; className?: string }) {
  const chosen = useCoach()
  const p = PERSONAS[who ?? chosen]
  const f = FACE[mood]
  const uid = useId()
  const clip = `${uid}c`
  const bg = `${uid}b`
  const lx = f.look ?? 0
  const [ldy, lrot, rdy, rrot] = f.brow
  const eye = (cx: number) => (
    <g key={cx}>
      <ellipse cx={cx} cy="43" rx="3.4" ry="2.4" fill="#fff" />
      <circle cx={cx + lx} cy={43 - Math.abs(lx) * 0.4} r="1.9" fill={p.iris} />
      <circle cx={cx + lx} cy={43 - Math.abs(lx) * 0.4} r="0.95" fill="#120f16" />
      <circle cx={cx + lx + 0.7} cy={42.2} r="0.5" fill="#fff" />
      <path d={`M${cx - 3.6} 42.6Q${cx} 39.6 ${cx + 3.6} 42.6`} stroke="#2a2030" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </g>
  )
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true" data-mood={mood}>
      <defs>
        <clipPath id={clip}>
          <circle cx="48" cy="48" r="47" />
        </clipPath>
        <radialGradient id={bg} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor={p.bg} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.bg} stopOpacity="0.18" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="47" fill={`url(#${bg})`} />
      <g clipPath={`url(#${clip})`}>
        {p.hairBack && <path d={p.hairBack} fill={p.hair} />}
        {/* Cuello y sombra bajo la mandíbula */}
        <path d="M42 56L42 70C45 73 51 73 54 70L54 56Z" fill={p.skin} />
        <path d="M42 60C45 64 51 64 54 60L54 65C51 67.5 45 67.5 42 65Z" fill={p.shade} opacity="0.7" />
        {/* Americana con solapas sobre camisa */}
        <path d="M6 100C8 80 24 72 40 68.5L48 80L56 68.5C72 72 88 80 90 100Z" fill={p.cloth} />
        <path d="M40 68.5L48 80L56 68.5L54 66.5C51 70 45 70 42 66.5Z" fill={p.shirt} />
        <path d="M40 68.5L44.5 88L48 80ZM56 68.5L51.5 88L48 80Z" fill={p.clothDark} />
        <path d="M26 74C30 82 31 92 30 100" stroke={p.clothDark} strokeWidth="1.2" fill="none" opacity="0.6" />
        {/* Orejas y cara */}
        <ellipse cx="33.5" cy="44" rx="3.2" ry="5" fill={p.shade} />
        <ellipse cx="62.5" cy="44" rx="3.2" ry="5" fill={p.shade} />
        <path d="M33 38C33 26 40 20 48 20C56 20 63 26 63 38C63 48 60.5 56 54.5 60.5C51.5 62.5 44.5 62.5 41.5 60.5C35.5 56 33 48 33 38Z" fill={p.skin} />
        <path d="M58 30C62 36 62.5 46 59.5 53C57.5 57.5 55 60 52 61.5C56.5 57 60 48 58 30Z" fill={p.shade} opacity="0.45" />
        {p.beard && <path d={p.beard} fill={p.hair} fillRule="evenodd" />}
        {p.curls && <path d="M33.5 38C33 33 33.5 30 35 28M62.5 38C63 33 62.5 30 61 28" stroke={p.hair} strokeWidth="2.4" fill="none" />}
        {p.curls?.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={p.hair} />)}
        {p.curls && <path d="M41 17.5Q44 15 47 16.5M52 16Q55.5 15.5 57.5 18" stroke={p.hairHi} strokeWidth="1.4" fill="none" strokeLinecap="round" />}
        {p.hairFront && <path d={p.hairFront} fill={p.hair} />}
        {p.hairLine && <path d={p.hairLine} stroke={p.hairHi} strokeWidth="1.5" fill="none" strokeLinecap="round" />}
        {/* Ojos (parpadean) */}
        <g className="coach-eyes">{[42, 54].map(eye)}</g>
        {p.glasses?.kind === 'round' && (
          <g stroke={p.glasses.frame} strokeWidth="1.4">
            <circle cx="42" cy="43" r="5.4" fill="#fff" fillOpacity="0.12" />
            <circle cx="54" cy="43" r="5.4" fill="#fff" fillOpacity="0.12" />
            <path d="M47.4 42.6Q48 41.8 48.6 42.6M36.6 42.5L33.8 41.5M59.4 42.5L62.2 41.5" fill="none" />
          </g>
        )}
        {p.glasses?.kind === 'rect' && (
          <g stroke={p.glasses.frame} strokeWidth="1.9">
            <rect x="35.5" y="39" width="12" height="8" rx="2.2" fill="#fff" fillOpacity="0.1" />
            <rect x="48.5" y="39" width="12" height="8" rx="2.2" fill="#fff" fillOpacity="0.1" />
            <path d="M47.5 41.6h1M35.5 41.5L33.5 41M60.5 41.5L62.5 41" fill="none" />
          </g>
        )}
        {/* Cejas */}
        <path d="M37.5 36.6Q41.5 34.3 46 35.6" stroke={p.brow} strokeWidth="2.3" strokeLinecap="round" fill="none" transform={`translate(0 ${ldy}) rotate(${lrot} 42 35.5)`} />
        <path d="M50 35.6Q54.5 34.3 58.5 36.6" stroke={p.brow} strokeWidth="2.3" strokeLinecap="round" fill="none" transform={`translate(0 ${rdy}) rotate(${rrot} 54 35.5)`} />
        {/* Nariz */}
        <path d="M48.6 44.5Q47.2 49.5 46 50.6Q48 52 50.6 50.8" stroke={p.shade} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {f.blush && (
          <g fill="#ff7a8a" opacity="0.28">
            <ellipse cx="38.5" cy="50" rx="3.4" ry="2" />
            <ellipse cx="57.5" cy="50" rx="3.4" ry="2" />
          </g>
        )}
        <Mouth kind={f.mouth} lip={p.lip} />
        <Hand mood={mood} p={p} />
        {mood === 'celebra' && (
          <g>
            <rect x="16" y="20" width="4" height="4" rx="1" fill="#c6f432" transform="rotate(25 18 22)" />
            <circle cx="78" cy="22" r="2.4" fill="#ff4d94" />
            <rect x="12" y="38" width="3.6" height="3.6" rx="1" fill="#22d3ee" transform="rotate(-15 14 40)" />
            <circle cx="24" cy="12" r="1.8" fill="#ffb020" />
          </g>
        )}
      </g>
    </svg>
  )
}
