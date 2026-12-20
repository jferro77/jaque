import { useEffect, useState } from 'react'

/** MEJ-009: confirmar la jugada antes de enviarla (puzzles con rating y partidas). Ajuste por dispositivo. */
const KEY = 'jaque:confirm-move'
const EVENT = 'jaque:confirm-move'

export const getConfirmMove = (): boolean => localStorage.getItem(KEY) === '1'

export function setConfirmMove(on: boolean) {
  localStorage.setItem(KEY, on ? '1' : '0')
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function useConfirmMove(): boolean {
  const [on, setOn] = useState(getConfirmMove)
  useEffect(() => {
    const f = () => setOn(getConfirmMove())
    window.addEventListener(EVENT, f)
    return () => window.removeEventListener(EVENT, f)
  }, [])
  return on
}
