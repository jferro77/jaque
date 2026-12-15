import { useCallback, useEffect, useRef, useState } from 'react'
import { db, type LinkedAccount } from '../../../lib/db'
import { connectChesscom, connectLichessUser, finishLichessConnect, GAMES_EVENT, isLichessCallback, OAUTH_KEY, refreshLinkedGames, startLichessConnect, unlinkAccount } from '../links'
import { replaceRoute } from '../../../lib/route'
import type { Strength } from '../../../lib/strength'
import { loadStrength } from '../../plan/level'
import { REVIEWS_EVENT } from '../../review/analysisQueue'
import { friendlyError } from '../../../lib/format'
import { readJson } from '../../../lib/storage'
import UsernameForm from '../UsernameForm'
import { SYNCED_EVENT } from '../syncStore'
import { box, btn } from './styles'
import { t } from '../../../i18n'
import { SectionHead } from '../../../ui/kit'
import Icon from '../../../ui/Icon'

/** Cuentas externas (Lichess y Chess.com). También la usa la introducción. */
export default function LinksSection() {
  const [links, setLinks] = useState<LinkedAccount[]>([])
  const [games, setGames] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [strength, setStrength] = useState<Strength | null>(null)
  /** Con una cuenta ya enlazada, conectar la otra queda plegado (JQ-030). */
  const [addOther, setAddOther] = useState(false)
  const handled = useRef(false)

  const load = useCallback(
    () =>
      // La fuerza es la misma estimación que en Inicio.
      Promise.all([db.links.toArray(), db.games.count(), loadStrength()]).then(([l, g, st]) => {
        setLinks(l)
        setGames(g)
        setStrength(st)
      }),
    [],
  )

  useEffect(() => {
    load()
    window.addEventListener(SYNCED_EVENT, load)
    window.addEventListener(GAMES_EVENT, load)
    window.addEventListener(REVIEWS_EVENT, load)
    return () => {
      window.removeEventListener(SYNCED_EVENT, load)
      window.removeEventListener(GAMES_EVENT, load)
      window.removeEventListener(REVIEWS_EVENT, load)
    }
  }, [load])

  const run = async (label: string, fn: () => Promise<void>, site = 'Lichess') => {
    setBusy(label)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(friendlyError(e, { site }))
    } finally {
      setBusy(null)
      load()
    }
  }

  const importGames = (l: LinkedAccount) =>
    run(
      `games-${l.id}`,
      async () => {
        await refreshLinkedGames(true)
      },
      l.id === 'lichess' ? 'Lichess' : 'Chess.com',
    )

  // Vuelta del OAuth de Lichess.
  useEffect(() => {
    if (handled.current || !isLichessCallback()) return
    handled.current = true
    const params = new URLSearchParams(location.search)
    replaceRoute({ name: 'account' })
    const saved = readJson<{ state: string; verifier: string }>(sessionStorage, OAUTH_KEY)
    sessionStorage.removeItem(OAUTH_KEY)
    const code = params.get('code')
    void Promise.resolve().then(() =>
      run('lichess', async () => {
        if (!saved || !code || params.get('state') !== saved.state)
          throw new Error(params.get('error') === 'access_denied' ? t('Has cancelado la conexión con Lichess.') : t('La conexión con Lichess no se pudo completar.'))
        await finishLichessConnect(code, saved.verifier)
      }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Los errores de conectar con usuario los muestra el propio campo (UsernameForm).
  const withBusy = (label: string) => async (fn: () => Promise<void>) => {
    setBusy(label)
    setError(null)
    try {
      await fn()
    } finally {
      setBusy(null)
      load()
    }
  }
  const connectLi = (u: string) => withBusy('lichess')(() => connectLichessUser(u))
  const connectCc = (u: string) => withBusy('chesscom')(() => connectChesscom(u))

  const unlink = (l: LinkedAccount) => run('unlink', () => unlinkAccount(l.id))

  const lichess = links.find((l) => l.id === 'lichess')
  const chesscom = links.find((l) => l.id === 'chesscom')

  return (
    <section className={box}>
      <SectionHead icon="link" color="var(--color-openings)">{t('Lichess y Chess.com')}</SectionHead>
      {links.length === 0 && <p className="text-sm text-gray-300">{t('Con tu usuario importamos tu rating y tus partidas.')}</p>}
      {strength?.fromGames && (
        <p className="rounded-lg bg-gray-900 p-3">
          {t('Nivel estimado:')} <strong>{strength.level.name}</strong> <span className="text-sm text-gray-400">(≈{strength.rating})</span>
        </p>
      )}

      {[lichess, chesscom].map(
        (l) =>
          l && (
            <div key={l.id} className="space-y-1 rounded-lg bg-gray-900 p-3 text-sm">
              <p className="flex items-center gap-1.5">
                <span className="text-ok" aria-hidden="true"><Icon name="check" size={16} /></span>
                <span>
                  <strong>{l.id === 'lichess' ? 'Lichess' : 'Chess.com'}</strong>: {t('Conectado como {name}', { name: l.username })}
                </span>
              </p>
              <p className="text-gray-400">
                {Object.entries(l.ratings)
                  .map(([k, v]) => `${RATING_NAMES[k] ?? k} ${v.rating}`)
                  .join(' · ') || t('Sin rating todavía')}
              </p>
              <div className="flex gap-2 pt-1">
                <button className={btn} disabled={!!busy} onClick={() => importGames(l)}>
                  {busy === `games-${l.id}` ? t('Importando…') : t('Actualizar partidas')}
                </button>
                <button className={btn} disabled={!!busy} onClick={() => unlink(l)}>
                  {t('Desconectar')}
                </button>
              </div>
            </div>
          ),
      )}

      {links.length > 0 && !addOther && (!lichess || !chesscom) ? (
        <button className="text-sm font-semibold text-brand underline-offset-4 hover:underline" onClick={() => setAddOther(true)}>
          + {lichess ? t('Conectar también Chess.com') : t('Conectar también Lichess')}
        </button>
      ) : (
        <>
        {!lichess && (
          <div className="space-y-1.5">
            <UsernameForm site="lichess" busy={busy === 'lichess'} disabled={!!busy} label={t('Conectar Lichess')} onConnect={connectLi} />
            <button className="text-sm font-semibold text-brand underline-offset-4 hover:underline" onClick={() => startLichessConnect()}>
              {t('O entrar con tu cuenta de Lichess')}
            </button>
          </div>
        )}
        {!chesscom && <UsernameForm site="chesscom" busy={busy === 'chesscom'} disabled={!!busy} label={t('Conectar Chess.com')} onConnect={connectCc} />}
        </>
      )}
      {games > 0 && <p className="text-sm text-gray-400">{t('{n} partidas importadas en este dispositivo.', { n: games })}</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
    </section>
  )
}

const RATING_NAMES: Record<string, string> = {
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: t('Rápidas'),
  classical: t('Clásicas'),
  correspondence: t('Correspondencia'),
  daily: t('Diarias'),
  puzzle: t('Puzzles'),
}
