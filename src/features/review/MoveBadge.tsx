import { CLASS_INFO, type MoveClass } from '../../lib/review'

/** Icono propio de la clasificación de una jugada (círculo de color con símbolo). */
export default function MoveBadge({ cls, size = 18 }: { cls: MoveClass; size?: number }) {
  const info = CLASS_INFO[cls]
  return (
    <span
      title={info.name}
      aria-label={info.name}
      className="inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold leading-none text-white shadow"
      style={{ background: info.color, width: size, height: size, fontSize: size * 0.55 }}
    >
      {info.symbol}
    </span>
  )
}
