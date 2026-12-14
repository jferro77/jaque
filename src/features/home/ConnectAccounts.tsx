import { useState } from 'react'
import Icon from '../../ui/Icon'
import { connectChesscom, connectLichessUser, startLichessConnect } from '../account/links'
import UsernameForm from '../account/UsernameForm'
import { t } from '../../i18n'

/** Conectar Lichess o Chess.com en un paso, desde Inicio. */
export default function ConnectAccounts({ compact = false }: { compact?: boolean }) {
  const [busy, setBusy] = useState<'lichess' | 'chesscom' | null>(null)

  const connect = (site: 'lichess' | 'chesscom') => async (username: string) => {
    setBusy(site)
    try {
      await (site === 'chesscom' ? connectChesscom(username) : connectLichessUser(username))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="min-w-0 space-y-3">
      {!compact && (
        <div>
          <h2 className="text-xl">{t('Trae tus partidas')}</h2>
          <p className="mt-1 text-sm text-gray-400">
            {t('Conecta tu cuenta y verás aquí tus partidas, analizadas jugada a jugada, y tu nivel real.')}
          </p>
        </div>
      )}
      <div className="grid min-w-0 gap-2 xl:grid-cols-2">
        {(['chesscom', 'lichess'] as const).map((site) => (
          <UsernameForm
            key={site}
            site={site}
            busy={busy === site}
            disabled={!!busy}
            label={t('Conectar')}
            buttonClass="btn btn-primary"
            onConnect={connect(site)}
          />
        ))}
      </div>
      <button className="flex items-center gap-1.5 text-left text-sm font-semibold text-brand underline-offset-4 hover:underline" onClick={() => startLichessConnect()}>
        <Icon name="link" size={16} className="shrink-0" /> {t('O entrar con tu cuenta de Lichess')}
      </button>
    </div>
  )
}
