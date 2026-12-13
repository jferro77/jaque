import { useId } from 'react'

/** Silueta del caballo (cabeza y cuello), mirando a la izquierda. */
const HORSE =
  'M19 49C19 43.500 22 40 27 36.500C24.500 36.500 22 37.500 19.500 39.500C16 42 11.500 41 10 37C8.800 33.800 10 31 12.500 28.500C15.500 25 18 20.500 22 17L23.500 7.500L29.500 12.500L34 6.500L37 13.500C45.500 17 49.500 25 49 33C48.600 40 45.500 43 45 49Z'

/** Mascota de Jaque: el caballo de ajedrez del icono, con su peana. Parpadea y `mood` cambia la boca. */
export default function Mascot({ size = 48, mood = 'happy', className = '' }: { size?: number; mood?: 'happy' | 'wow' | 'calm'; className?: string }) {
  const bg = useId()
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d0aa" />
          <stop offset="1" stopColor="#e3a46d" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill={`url(#${bg})`} />
      <g stroke="#0f1a2e" strokeWidth="2" strokeLinejoin="round">
        <path d={HORSE} fill="#22375f" />
        {/* Peana */}
        <rect x="17" y="47.500" width="30" height="5.500" rx="2.500" fill="#2c4673" />
        <rect x="13.500" y="53" width="37" height="6" rx="3" fill="#22375f" />
      </g>
      {/* Crin y brillos */}
      <g fill="none" strokeLinecap="round">
        <path d="M37 16.500C43 20 45.800 26 45.500 33C45.200 38 43 41 42.200 45" stroke="#2fd6c8" strokeWidth="2.800" />
        <path d="M18 55.500h20" stroke="#6f8fc4" strokeWidth="1.400" />
      </g>
      {/* Ojo */}
      <g className="mascot-eye">
        <ellipse cx="27" cy="22.500" rx="4.300" ry="4.800" fill="#fff" />
        <circle cx="26.200" cy="23.200" r="2.600" fill="#0f1a2e" />
        <circle cx="27.200" cy="22" r="1" fill="#fff" />
      </g>
      {/* Ollar */}
      <circle cx="13.800" cy="31.500" r="1.200" fill="#0f1a2e" />
      {/* Boca */}
      {mood === 'wow' ? (
        <ellipse cx="17" cy="36" rx="2.800" ry="3" fill="#fff" />
      ) : mood === 'happy' ? (
        <path d="M12 34.500C15 39.500 20.500 38.500 23 33.500C19.500 35.500 15.500 36 12 34.500Z" fill="#fff" />
      ) : (
        <path d="M13 36c3 1.800 6.500 1.300 9-1" stroke="#fff" strokeWidth="1.700" fill="none" strokeLinecap="round" />
      )}
      {/* Mejilla */}
      <ellipse cx="29.500" cy="31" rx="3.200" ry="2" fill="#ff8f80" opacity="0.8" />
    </svg>
  )
}
