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

/** F8: barra de ventaja al jugar contra el entrenador. Encendida por defecto; se apaga para jugar «a ciegas». */
const BAR_KEY = 'jaque:bot-evalbar'

export const getBotEvalBar = (): boolean => localStorage.getItem(BAR_KEY) !== '0'

export function setBotEvalBar(on: boolean) {
  localStorage.setItem(BAR_KEY, on ? '1' : '0')
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function useBotEvalBar(): boolean {
  const [on, setOn] = useState(getBotEvalBar)
  useEffect(() => {
    const f = () => setOn(getBotEvalBar())
    window.addEventListener(EVENT, f)
    return () => window.removeEventListener(EVENT, f)
  }, [])
  return on
}
