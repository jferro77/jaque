import RichIcon from './RichIcon'

/**
 * Llama (icono rico, Fluent Emoji). `lit` = racha de hoy hecha (naranja); apagada, gris.
 * `igniting` reproduce la animación de encendido (crece, brilla y suelta chispas).
 */
export default function Flame({ size = 24, lit, igniting, className = '' }: { size?: number; lit: boolean; igniting?: boolean; className?: string }) {
  return (
    <span className={`flame relative inline-grid shrink-0 place-items-center ${igniting ? 'flame-ignite' : ''} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {igniting && (
        <span className="flame-sparks">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ '--a': `${i * 60 - 150}deg` } as React.CSSProperties} />
          ))}
        </span>
      )}
      <RichIcon name="flame" color="var(--color-flame)" size={size} muted={!lit} className={lit ? 'flame-lit' : ''} />
    </span>
  )
}
