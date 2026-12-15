import { useEffect, useState } from 'react'
import { db, type LinkedAccount } from '../../lib/db'
import { GAMES_EVENT } from './links'
import { SYNCED_EVENT } from './syncStore'

export const SITE_NAME: Record<LinkedAccount['id'], string> = { lichess: 'Lichess', chesscom: 'Chess.com' }

/** Cuentas de Lichess/Chess.com enlazadas (`null` mientras carga). Se actualiza al conectar, desconectar o sincronizar. */
export function useLinkedAccounts(): LinkedAccount[] | null {
  const [links, setLinks] = useState<LinkedAccount[] | null>(null)
  useEffect(() => {
    let live = true
    const load = () => void db.links.toArray().then((l) => live && setLinks(l))
    load()
    window.addEventListener(GAMES_EVENT, load)
    window.addEventListener(SYNCED_EVENT, load)
    return () => {
      live = false
      window.removeEventListener(GAMES_EVENT, load)
      window.removeEventListener(SYNCED_EVENT, load)
    }
  }, [])
  return links
}
