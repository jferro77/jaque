import { useState } from 'react'
import Icon from '../../ui/Icon'
import { connectChesscom, connectLichessUser, startLichessConnect } from '../account/links'

/** Conectar Lichess o Chess.com en un paso, desde Inicio. */
export default function ConnectAccounts({ compact = false }: { compact?: boolean }) {
  const [user, setUser] = useState('')
  const [liUser, setLiUser] = useState('')
  const [busy, setBusy] = useState<'lichess' | 'chesscom' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const connect = async (site: 'lichess' | 'chesscom') => {
    setBusy(site)
    setError(null)
    try {
      if (site === 'chesscom') {
        await connectChesscom(user)
        setUser('')
      } else {
        await connectLichessUser(liUser)
        setLiUser('')
      }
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
      <div className="grid gap-2 xl:grid-cols-2">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            connect('chesscom')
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
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            connect('lichess')
          }}
        >
          <input
            className="input min-w-0 flex-1"
            required
            placeholder="Usuario de Lichess"
            aria-label="Usuario de Lichess"
            autoComplete="off"
            autoCapitalize="none"
            value={liUser}
            onChange={(e) => setLiUser(e.target.value)}
          />
          <button className="btn btn-primary shrink-0" disabled={!!busy}>
            {busy === 'lichess' ? 'Conectando…' : 'Conectar'}
          </button>
        </form>
      </div>
      <button className="flex items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline" onClick={() => startLichessConnect()}>
        <Icon name="link" size={16} /> O entrar con tu cuenta de Lichess
      </button>
      {error && <p className="text-sm text-coral">{error}</p>}
    </div>
  )
}
