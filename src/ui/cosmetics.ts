import { useEffect, useState } from 'react'
import { DEFAULTS, itemById, type ItemKind } from '../lib/collection'
import { getBoardTheme, getPieces, setBoardTheme, setPieces } from './theme'

/**
 * Diversión F7: lo que se lleva puesto (tablero, piezas, atuendo del entrenador y marco), en local para pintarlo al
 * instante. La copia sincronizada vive en el ajuste `collection` (`features/collection/collectionStore.ts`).
 */

const EVENT = 'jaque:cosmetics'
const KEYS: Record<'coach' | 'frame', string> = { coach: 'jaque:coachAcc', frame: 'jaque:frame' }
/** Marca local de cuándo se equipó por última vez (para no pisar con algo más antiguo al sincronizar). */
export const EQUIPPED_AT_KEY = 'jaque:equippedAt'

export function getEquipped(kind: ItemKind): string {
  if (kind === 'board') return getBoardTheme()
  if (kind === 'pieces') return getPieces()
  const v = localStorage.getItem(KEYS[kind])
  return v && itemById(`${kind}:${v}`) ? v : DEFAULTS[kind]
}

/** Aplica en local (sin guardar en la vitrina sincronizada). */
export function wear(kind: ItemKind, value: string) {
  if (!itemById(`${kind}:${value}`)) return
  if (kind === 'board') setBoardTheme(value)
  else if (kind === 'pieces') setPieces(value)
  else localStorage.setItem(KEYS[kind], value)
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function useEquipped(kind: ItemKind): string {
  const [v, set] = useState(() => getEquipped(kind))
  useEffect(() => {
    const on = () => set(getEquipped(kind))
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [kind])
  return v
}
