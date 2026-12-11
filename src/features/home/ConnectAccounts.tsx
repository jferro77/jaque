import { useState } from 'react'
import Icon from '../../ui/Icon'
import { connectChesscom, startLichessConnect } from '../account/links'

/** Conectar Lichess o Chess.com en un paso, desde Inicio. */
export default function ConnectAccounts({ compact = false }: { compact?: boolean }) {
  const [user, setUser] = useState('')
  const [busy, setBusy] = useState<'lichess' | 'chesscom' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const cc = async () => {
    setBusy('chesscom')
    setError(null)
    try {
      await connectChesscom(user)
      setUser('')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-3">
      {!compact && (
        <div>
          <h2 className="text-xl">Trae tus partidas</h2>
          <p className="mt-1 text-sm text-gray-400">
            Conecta tu cuenta y verás aquí tus partidas, analizadas jugada a jugada, y tu nivel real.
          </p>
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            cc()
          }}
        >
          <input
            className="input min-w-0 flex-1"
            required
            placeholder="Usuario de Chess.com"
            aria-label="Usuario de Chess.com"
            autoComplete="off"
            autoCapitalize="none"
            value={user}
            onChange={(e) => setUser(e.target.value)}
          />
          <button className="btn btn-primary shrink-0" disabled={!!busy}>
            {busy === 'chesscom' ? 'Conectando…' : 'Conectar'}
          </button>
        </form>
        <button
          className="btn w-full"
          disabled={!!busy}
          onClick={() => {
            setBusy('lichess')
            startLichessConnect()
          }}
        >
          <Icon name="link" size={18} />
          {busy === 'lichess' ? 'Abriendo Lichess…' : 'Conectar con Lichess'}
        </button>
      </div>
      {error && <p className="text-sm text-coral">{error}</p>}
    </div>
  )
}
