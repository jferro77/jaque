import { useEffect, useState } from 'react'

/** Entrenadores disponibles: el usuario elige uno en Ajustes → Apariencia. */
export const COACHES = ['vera', 'marco', 'alex'] as const
export type CoachId = (typeof COACHES)[number]

/** Lo que el entrenador transmite: cada pantalla elige el gesto según su función. */
export type CoachMood = 'explica' | 'piensa' | 'acierto' | 'corrige' | 'pista' | 'celebra' | 'anima'

const KEY = 'jaque:coach'
const EVENT = 'jaque:coach'

export function getCoach(): CoachId {
  const v = localStorage.getItem(KEY)
  return (COACHES as readonly string[]).includes(v ?? '') ? (v as CoachId) : 'vera'
}

export function setCoach(id: CoachId) {
  localStorage.setItem(KEY, id)
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function useCoach(): CoachId {
  const [id, setId] = useState(getCoach)
  useEffect(() => {
    const on = () => setId(getCoach())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return id
}
