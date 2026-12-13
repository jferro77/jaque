import { useEffect, useState } from 'react'
import { XP_EVENT, type XpAward } from './store'

/** `true` durante la animación de encendido de la llama (primera actividad del día). */
export function useIgnite(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let t = 0
    const h = (e: Event) => {
      if (!(e as CustomEvent<XpAward | undefined>).detail?.streak) return
      setOn(true)
      window.clearTimeout(t)
      t = window.setTimeout(() => setOn(false), 1800)
    }
    window.addEventListener(XP_EVENT, h)
    return () => {
      window.removeEventListener(XP_EVENT, h)
      window.clearTimeout(t)
    }
  }, [])
  return on
}
