import { useEffect, useRef, useState, type RefObject } from 'react'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'

/** «4:05», «1:02:09»; con menos de 10 segundos, décimas. */
function face(ms: number): string {
  if (ms < 10_000) return (Math.floor(ms / 100) / 10).toFixed(1)
  const s = Math.ceil(ms / 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`
}

/**
 * Tu reloj. Lleva la cuenta él solo (en `leftRef`, ms) para no repintar el tablero a cada paso. Se para al salir de la app o
 * de la partida: es para practicar, no para castigar una llamada.
 */
export default function GameClock({ leftRef, running, low, onSecond, onFlag }: { leftRef: RefObject<number>; running: boolean; /** Por debajo de esto (ms), en rojo. */ low: number; onSecond: () => void; onFlag: () => void }) {
  /** Lo que se ve (ms). */
  const [shown, setShown] = useState<number | null>(null)
  const calls = useRef({ onSecond, onFlag })
  useEffect(() => {
    calls.current = { onSecond, onFlag }
  })
  useEffect(() => {
    let last = performance.now()
    let second = Math.ceil(leftRef.current / 1000)
    const spend = () => {
      const now = performance.now()
      // Un salto grande es el móvil dormido, no tú pensando.
      if (running && !document.hidden) leftRef.current = Math.max(0, leftRef.current - Math.min(now - last, 2000))
      last = now
      setShown(leftRef.current)
    }
    spend()
    if (!running) return
    const id = setInterval(() => {
      spend()
      if (leftRef.current <= 0) {
        clearInterval(id)
        return calls.current.onFlag()
      }
      const s = Math.ceil(leftRef.current / 1000)
      if (s !== second) {
        second = s
        calls.current.onSecond()
      }
    }, 100)
    return () => {
      clearInterval(id)
      spend()
    }
  }, [running, leftRef])
  return (
    <span
      role="timer"
      aria-label={t('Tu reloj')}
      data-testid="game-clock"
      className={`figure flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 text-xl tabular-nums ${shown !== null && shown < low ? 'bg-coral-soft text-coral' : running ? 'bg-brand-soft text-brand-strong' : 'bg-gray-700 text-gray-300'}`}
    >
      <Icon name="clock" size={18} />
      {shown !== null && face(shown)}
    </span>
  )
}
