import { useState } from 'react'
import Icon from '../../ui/Icon'
import { connectChesscom, connectLichessUser, startLichessConnect } from '../account/links'
import UsernameForm from '../account/UsernameForm'
import { SITE_NAME, useLinkedAccounts } from '../account/useLinkedAccounts'
import { t } from '../../i18n'

/**
 * Conectar Lichess o Chess.com en un paso, desde Inicio y Partidas. Con una cuenta ya enlazada no invita a
 * conectar: muestra un estado discreto «Conectado como X» (JQ-030).
 */
export default function ConnectAccounts({ compact = false }: { compact?: boolean }) {
  const [busy, setBusy] = useState<'lichess' | 'chesscom' | null>(null)
  const links = useLinkedAccounts()

  const connect = (site: 'lichess' | 'chesscom') => async (username: string) => {
    setBusy(site)
    try {
      await (site === 'chesscom' ? connectChesscom(username) : connectLichessUser(username))
    } finally {
      setBusy(null)
    }
  }

  if (links === null) return <div className="h-24 animate-pulse" aria-busy="true" />
  if (links.length > 0)
    return (
      <div className="flex min-w-0 flex-wrap items-center gap-2" data-testid="connected-state">
        {links.map((l) => (
          <span
            key={l.id}
            className="flex min-w-0 items-center gap-2 rounded-full bg-ok-soft py-1 pl-1 pr-3.5 text-sm font-semibold"
            title={t('Tus partidas nuevas llegan solas.')}
            aria-label={`${t('Conectado como {name}', { name: l.username })} · ${SITE_NAME[l.id]}`}
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok text-gray-900">
              <Icon name="check" size={16} />
            </span>
            <span className="truncate">{l.username}</span>
            <span className="shrink-0 text-gray-400">· {SITE_NAME[l.id]}</span>
          </span>
        ))}
        <span className="flex items-center gap-1 text-xs font-semibold text-gray-400">
          <Icon name="refresh" size={14} /> {t('Sincroniza solo')}
        </span>
      </div>
    )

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
