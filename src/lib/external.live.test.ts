import { describe, expect, it } from 'vitest'
import { chesscomGames } from './external'

/**
 * Prueba de la importación de Chess.com contra la API pública real (Fase 4). Necesita red, así que solo corre
 * con `JAQUE_LIVE=1` (`npm run check:chesscom` lo pone): `npm test` no depende de internet.
 */
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const live = env.JAQUE_LIVE === '1' || env.npm_lifecycle_event === 'check:chesscom'
const user = env.JAQUE_CHESSCOM_USER ?? 'erik'

describe.skipIf(!live)('Chess.com en vivo', () => {
  it('descarga y convierte las partidas del último mes', async () => {
    const games = await chesscomGames(user, 1)
    expect(games.length).toBeGreaterThan(0)
    for (const g of games) {
      expect(g.moves.length).toBeGreaterThan(0)
      expect(['1-0', '0-1', '1/2-1/2']).toContain(g.result)
      expect(['white', 'black']).toContain(g.userColor)
    }
  }, 60_000)

  it('un usuario que no existe da un mensaje claro', async () => {
    await expect(chesscomGames('zz-no-existe-jaque-9', 1)).rejects.toThrow('Ese usuario no existe en Chess.com.')
  }, 30_000)
})
