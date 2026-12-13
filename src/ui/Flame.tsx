import { useId } from 'react'

/**
 * Llama rellena con degradado. `lit` = racha de hoy hecha (naranja); apagada, gris.
 * `igniting` reproduce la animación de encendido (crece, brilla y suelta chispas).
 */
export default function Flame({ size = 24, lit, igniting, className = '' }: { size?: number; lit: boolean; igniting?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <span className={`flame relative inline-grid shrink-0 place-items-center ${igniting ? 'flame-ignite' : ''} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {igniting && (
        <span className="flame-sparks">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ '--a': `${i * 60 - 150}deg` } as React.CSSProperties} />
          ))}
        </span>
      )}
      <svg viewBox="0 0 24 24" width={size} height={size} className={lit ? 'flame-lit' : ''}>
        <defs>
          <linearGradient id={`fo${id}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={lit ? '#ff4d1f' : 'var(--color-gray-500)'} />
            <stop offset="1" stopColor={lit ? '#ffb02e' : 'var(--color-gray-600)'} />
          </linearGradient>
          <linearGradient id={`fi${id}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={lit ? '#ffd23f' : 'var(--color-gray-400)'} />
            <stop offset="1" stopColor={lit ? '#fff3b0' : 'var(--color-gray-500)'} />
          </linearGradient>
        </defs>
        <path
          fill={`url(#fo${id})`}
          d="M12 22.5c4.6 0 8-3.2 8-7.7 0-4.1-2.7-6.2-4.1-9.5-.7 2.3-1.8 3.4-3.3 3.9C12.6 6.2 10.7 3.6 8.4 1.8c.2 3.5-2.5 5.7-3.7 8.2A8.3 8.3 0 0 0 4 14.8c0 4.5 3.4 7.7 8 7.7z"
        />
        <path fill={`url(#fi${id})`} d="M12 21c2.3 0 4-1.6 4-3.9 0-2.2-1.5-3.3-2.3-5.1-.4 1.3-1 1.9-1.9 2.2.1-1.6-.8-2.9-2-3.9.1 1.9-1.4 3.1-1.7 4.6-.1.4-.1.8-.1 1.2 0 2.3 1.7 4.9 4 4.9z" />
      </svg>
    </span>
  )
}
