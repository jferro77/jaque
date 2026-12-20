import type { ReactNode } from 'react'
import { CLASS_INFO, type MoveClass } from '../../lib/review'

/** Signos de ajedrez (!!, ?…) en letra muy gruesa, centrados en el círculo de 24×24. */
const mark = (t: string) => (
  <text x="12" y="12.6" textAnchor="middle" dominantBaseline="central" fontSize={t.length > 1 ? 12.5 : 15} fontWeight={900} fill="#fff" letterSpacing={t.length > 1 ? -0.6 : 0}>
    {t}
  </text>
)

/** Dibujo de cada clase: los signos con texto y el resto con iconos rellenos o de trazo grueso. */
const GLYPH: Record<MoveClass, ReactNode> = {
  brilliant: mark('!!'),
  great: mark('!'),
  tricky: mark('!?'),
  inaccuracy: mark('?!'),
  mistake: mark('?'),
  blunder: mark('??'),
  best: <path d="M12 4.6l2.2 4.5 4.9.7-3.6 3.5.9 4.9L12 15.9l-4.4 2.3.9-4.9-3.6-3.5 4.9-.7z" fill="#fff" />,
  excellent: (
    <path
      d="M6 11h2.4v7.4H6zM9.6 18.4V11l2.8-4.6c.3-.6 1-.8 1.5-.5.6.3.8.9.7 1.5l-.6 2.6h3.4c.9 0 1.6.9 1.4 1.8l-1.2 5.3c-.2.8-.9 1.3-1.6 1.3z"
      fill="#fff"
    />
  ),
  good: <path d="M7 12.4l3.3 3.2L17 8.8" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />,
  book: (
    <path
      d="M5.5 7.2c2.3-.6 4.5-.3 6 .9v10c-1.5-1.1-3.7-1.4-6-.9zM18.5 7.2c-2.3-.6-4.5-.3-6 .9v10c1.5-1.1 3.7-1.4 6-.9z"
      fill="#fff"
    />
  ),
  forced: <path d="M7 12h10" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />,
  miss: <path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />,
}

/**
 * Icono de la clasificación de una jugada: círculo de color con su signo o dibujo, con un canto oscuro abajo.
 * `size` en píxeles, o `'fill'` para ocupar el contenedor (insignia sobre el tablero).
 */
export default function MoveBadge({ cls, size = 18 }: { cls: MoveClass; size?: number | 'fill' }) {
  const info = CLASS_INFO[cls]
  const px = size === 'fill' ? '100%' : size
  return (
    <svg viewBox="0 0 24 24" width={px} height={px} role="img" aria-label={info.name} className="inline-block shrink-0 select-none drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.35)]">
      <title>{info.name}</title>
      <circle cx="12" cy="12" r="11.5" fill={info.color} />
      <circle cx="12" cy="12" r="11.5" fill="none" stroke="rgb(0 0 0 / 0.18)" strokeWidth="1" />
      {GLYPH[cls]}
    </svg>
  )
}
