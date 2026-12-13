/** Mascota de Jaque: un caballito de ajedrez simpático que parpadea. `mood` cambia la boca. */
export default function Mascot({ size = 48, mood = 'happy', className = '' }: { size?: number; mood?: 'happy' | 'wow' | 'calm'; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="mascot-shine" cx="0.3" cy="0.25" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="mascot-clip">
          <circle cx="32" cy="32" r="31" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="31" fill="var(--color-brand)" />
      <circle cx="32" cy="32" r="31" fill="url(#mascot-shine)" />
      <g clipPath="url(#mascot-clip)">
        {/* Cabeza y cuello */}
        <path d="M22 64C21 52 22 45 25 40C20 41 15 40 12 38C9 36 8 32 10 29C13 23 17 18 22 15L25 6L30 12C37 12 44 17 46 26C48 34 48 48 48 64Z" fill="#fff8ef" />
        {/* Hocico */}
        <path d="M10 29C8 32 9 36 12 38C15 40 19 41 25 40C22 38 17 37 14 34C12 32 11 30 10 29Z" fill="#f1d9bf" />
        {/* Crin */}
        <path d="M30 11C36 9 43 13 46 19C50 21 50 27 48 30C52 34 51 40 49 43C52 47 51 52 48 56C50 58 50 62 48 64H46C46 50 46 34 44 26C42 19 37 14 30 13Z" fill="#ff8a3d" />
        <path d="M27 9C29 7 32 7 34 9L31 13Z" fill="#ffb347" />
      </g>
      {/* Ollar */}
      <ellipse cx="12.3" cy="31.5" rx="1.2" ry="1.5" fill="#5a3a2a" />
      {/* Ojo */}
      <g className="mascot-eye">
        <ellipse cx="27" cy="22.5" rx="3.6" ry="4.2" fill="#1b1f33" />
        <circle cx="28.3" cy="21" r="1.4" fill="#fff" />
      </g>
      {/* Boca */}
      {mood === 'wow' ? (
        <ellipse cx="16.5" cy="37" rx="1.8" ry="2" fill="#5a3a2a" />
      ) : (
        <path d={mood === 'happy' ? 'M13 36.2c1.8 1.6 4.2 1.9 6.4 0.9' : 'M13.5 36.8h5'} stroke="#5a3a2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      )}
      {/* Mejilla */}
      <ellipse cx="24.5" cy="30.5" rx="2.8" ry="1.8" fill="#ff9a8a" opacity="0.65" />
    </svg>
  )
}
