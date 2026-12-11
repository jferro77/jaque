import { authReturnUrl } from '../../lib/native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { clearLocalData, exportData, importData } from '../../lib/backup'
import { db, type LinkedAccount } from '../../lib/db'
import {
  chesscomAccount,
  chesscomGames,
  lichessAccount,
  lichessAuthUrl,
  lichessExchangeCode,
  lichessGames,
  pkceChallenge,
  randomToken,
  suggestedLevel,
} from '../../lib/external'
import { replaceRoute } from '../../lib/route'
import { supabase } from '../../lib/supabase'
import { removePushSubscription } from '../gamification/notify'
import { KEY as ONBOARDING_KEY } from '../onboarding/state'
import Icon, { type IconName } from '../../ui/Icon'
import { setThemePref, useThemePref, type ThemePref } from '../../ui/theme'
import { deleteAccount, replaceLocalWithAccount, signOut, SYNCED_EVENT, syncNow, useSyncState } from './syncStore'

const box = 'card space-y-3'
const btn = 'btn'
const primary = 'btn btn-primary'
const input = 'input'

const OAUTH_KEY = 'jaque-lichess-oauth'
const redirectUri = () => `${authReturnUrl()}?lichess=callback`

/** ¿La URL actual es la vuelta del OAuth de Lichess? */
export const isLichessCallback = () => new URLSearchParams(location.search).get('lichess') === 'callback'

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="page-title">Cuenta y ajustes</h1>
      <AccountBox />
      <AppearanceBox />
      <LinksBox />
      <DataBox />
      <AboutBox />
    </div>
  )
}

const THEMES: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Como el sistema', icon: 'contrast' },
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'dark', label: 'Oscuro', icon: 'moon' },
]

function AppearanceBox() {
  const pref = useThemePref()
  return (
    <section className={box}>
      <h2 className="text-lg">Apariencia</h2>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tema">
        {THEMES.map((t) => (
          <button key={t.id} role="radio" aria-checked={pref === t.id} className="chip" aria-pressed={pref === t.id} onClick={() => setThemePref(t.id)}>
            <Icon name={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </div>
      <button
        className="block text-left text-sm font-semibold text-brand underline-offset-4 hover:underline"
        onClick={() => {
          localStorage.removeItem(ONBOARDING_KEY)
          location.reload()
        }}
      >
        Repetir la introducción (nivel, cuentas, repertorio y objetivo)
      </button>
    </section>
  )
}

function AccountBox() {
  const s = useSyncState()
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [askLeave, setAskLeave] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const leave = async (clearDevice: boolean) => {
    setLeaving(true)
    try {
      await removePushSubscription()
      await signOut({ clearDevice })
    } finally {
      setLeaving(false)
      setAskLeave(false)
    }
  }

  if (!s.configured) {
    return (
      <section className={box}>
        <h2 className="text-lg">Modo local</h2>
        <p className="text-sm text-gray-300">
          Tu progreso se guarda solo en este dispositivo. La cuenta y la sincronización entre dispositivos se activan
          cuando la app se configura con Supabase (ver <code>docs/supabase.md</code>).
        </p>
      </section>
    )
  }

  if (!s.user) {
    const sendLink = async () => {
      setMsg(null)
      const { error } = await supabase!.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: authReturnUrl() },
      })
      setMsg(error ? `Error: ${error.message}` : 'Te hemos enviado un enlace. Ábrelo en este dispositivo para entrar.')
    }
    return (
      <section className={box}>
        <h2 className="text-lg">Entra para guardar tu progreso en la nube</h2>
        <p className="text-sm text-gray-300">
          Con una cuenta, tu progreso se sincroniza entre el móvil y el ordenador. Lo que ya has hecho en este
          dispositivo se añade a tu cuenta.
        </p>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            sendLink()
          }}
        >
          <input className={`${input} flex-1`} type="email" required placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className={primary}>Enviar enlace de acceso</button>
        </form>
        <button
          className={btn}
          onClick={() =>
            supabase!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authReturnUrl() } })
          }
        >
          Entrar con Google
        </button>
        {msg && <p className="text-sm text-gray-300">{msg}</p>}
      </section>
    )
  }

  const statusText = {
    idle: s.lastSync ? `Sincronizado a las ${new Date(s.lastSync).toLocaleTimeString('es')}` : 'Listo',
    syncing: 'Sincronizando…',
    error: `Error al sincronizar: ${s.error}`,
    offline: 'Sin conexión: los cambios se subirán al volver a conectarte.',
    'other-account': '',
  }[s.status]

  return (
    <section className={box}>
      <h2 className="text-lg">Tu cuenta</h2>
      <p className="text-sm text-gray-300">{s.user.email}</p>
      {s.status === 'other-account' ? (
        <div className="space-y-2 rounded-lg bg-amber-900/40 p-3 text-sm">
          <p>Los datos de este dispositivo pertenecen a otra cuenta. Para usar esta, hay que borrarlos de aquí (siguen en la otra cuenta).</p>
          <div className="flex gap-2">
            <button className={primary} onClick={() => replaceLocalWithAccount()}>
              Borrar de este dispositivo y descargar mi progreso
            </button>
            <button className={btn} onClick={() => leave(false)}>
              Cerrar sesión
            </button>
          </div>
        </div>
      ) : (
        <p className={`text-sm ${s.status === 'error' ? 'text-red-400' : 'text-gray-400'}`}>{statusText}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={btn} disabled={s.status === 'syncing'} onClick={() => syncNow()}>
          Sincronizar ahora
        </button>
        <button className={btn} aria-expanded={askLeave} onClick={() => setAskLeave(!askLeave)}>
          Cerrar sesión
        </button>
      </div>
      {askLeave && (
        <div className="space-y-2 rounded-lg bg-gray-900 p-3 text-sm" role="group" aria-label="Cerrar sesión">
          <p>Tu progreso ya está guardado en tu cuenta. ¿Qué hacemos con la copia de este dispositivo?</p>
          <div className="flex flex-wrap gap-2">
            <button className={btn} disabled={leaving} onClick={() => leave(false)}>
              Mantenerla aquí
            </button>
            <button className={btn} disabled={leaving} onClick={() => leave(true)}>
              Borrarla de este dispositivo
            </button>
            <button className={btn} disabled={leaving} onClick={() => setAskLeave(false)}>
              Cancelar
            </button>
          </div>
          <p className="text-xs text-gray-400">Bórrala si el dispositivo es compartido.</p>
        </div>
      )}
    </section>
  )
}

export function LinksBox() {
  const [links, setLinks] = useState<LinkedAccount[]>([])
  const [games, setGames] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ccUser, setCcUser] = useState('')
  const handled = useRef(false)

  const load = useCallback(async () => {
    setLinks(await db.links.toArray())
    setGames(await db.games.count())
  }, [])

  useEffect(() => {
    load()
    window.addEventListener(SYNCED_EVENT, load)
    return () => window.removeEventListener(SYNCED_EVENT, load)
  }, [load])

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
      load()
    }
  }

  const importGames = (l: LinkedAccount) =>
    run(`games-${l.id}`, async () => {
      const gs = l.id === 'lichess' ? await lichessGames(l.username) : await chesscomGames(l.username)
      await db.games.bulkPut(gs)
    })

  // Vuelta del OAuth de Lichess.
  useEffect(() => {
    if (handled.current || !isLichessCallback()) return
    handled.current = true
    const params = new URLSearchParams(location.search)
    replaceRoute({ name: 'account' })
    const saved = JSON.parse(sessionStorage.getItem(OAUTH_KEY) ?? 'null') as { state: string; verifier: string } | null
    sessionStorage.removeItem(OAUTH_KEY)
    const code = params.get('code')
    if (!saved || !code || params.get('state') !== saved.state) {
      setError(params.get('error') === 'access_denied' ? 'Has cancelado la conexión con Lichess.' : 'La conexión con Lichess no se pudo completar.')
      return
    }
    run('lichess', async () => {
      const token = await lichessExchangeCode(code, saved.verifier, redirectUri())
      const acc = await lichessAccount(token)
      await db.links.put(acc)
      await db.games.bulkPut(await lichessGames(acc.username))
      syncNow()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const connectLichess = async () => {
    const verifier = randomToken(48)
    const state = randomToken(16)
    sessionStorage.setItem(OAUTH_KEY, JSON.stringify({ verifier, state }))
    location.href = lichessAuthUrl({ redirectUri: redirectUri(), challenge: await pkceChallenge(verifier), state })
  }

  const connectChesscom = () =>
    run('chesscom', async () => {
      const acc = await chesscomAccount(ccUser)
      await db.links.put(acc)
      await db.games.bulkPut(await chesscomGames(acc.username))
      setCcUser('')
      syncNow()
    })

  const unlink = (l: LinkedAccount) =>
    run('unlink', async () => {
      await db.links.delete(l.id)
      await db.games.where('source').equals(l.id).delete()
      syncNow()
    })

  const lichess = links.find((l) => l.id === 'lichess')
  const chesscom = links.find((l) => l.id === 'chesscom')
  const suggestion = suggestedLevel(links)

  return (
    <section className={box}>
      <h2 className="text-lg">Lichess y Chess.com</h2>
      <p className="text-sm text-gray-300">
        Conecta tus cuentas para importar tu rating y tus partidas. Así te sugerimos un nivel y, más adelante,
        personalizamos los ejercicios según tus partidas.
      </p>
      {suggestion && (
        <p className="rounded-lg bg-gray-900 p-3">
          Nivel sugerido: <strong>{suggestion.level.name}</strong>{' '}
          <span className="text-sm text-gray-400">(≈ {suggestion.rating} en la escala de la app)</span>
        </p>
      )}

      {[lichess, chesscom].map(
        (l) =>
          l && (
            <div key={l.id} className="space-y-1 rounded-lg bg-gray-900 p-3 text-sm">
              <p>
                <strong>{l.id === 'lichess' ? 'Lichess' : 'Chess.com'}</strong>: {l.username}
              </p>
              <p className="text-gray-400">
                {Object.entries(l.ratings)
                  .map(([k, v]) => `${RATING_NAMES[k] ?? k} ${v.rating}`)
                  .join(' · ') || 'Sin rating todavía'}
              </p>
              <div className="flex gap-2 pt-1">
                <button className={btn} disabled={!!busy} onClick={() => importGames(l)}>
                  {busy === `games-${l.id}` ? 'Importando…' : 'Actualizar partidas'}
                </button>
                <button className={btn} disabled={!!busy} onClick={() => unlink(l)}>
                  Desconectar
                </button>
              </div>
            </div>
          ),
      )}

      {!lichess && (
        <button className={btn} disabled={!!busy} onClick={connectLichess}>
          {busy === 'lichess' ? 'Conectando con Lichess…' : 'Conectar Lichess'}
        </button>
      )}
      {!chesscom && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            connectChesscom()
          }}
        >
          <input className={`${input} flex-1`} required placeholder="Usuario de Chess.com" value={ccUser} onChange={(e) => setCcUser(e.target.value)} />
          <button className={btn} disabled={!!busy}>
            {busy === 'chesscom' ? 'Conectando…' : 'Conectar Chess.com'}
          </button>
        </form>
      )}
      {games > 0 && <p className="text-sm text-gray-400">{games} partidas importadas en este dispositivo.</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
    </section>
  )
}

const RATING_NAMES: Record<string, string> = {
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Rápidas',
  classical: 'Clásicas',
  correspondence: 'Correspondencia',
  daily: 'Diarias',
  puzzle: 'Puzzles',
}

function DataBox() {
  const s = useSyncState()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const doExport = async () => {
    const data = await exportData()
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `jaque-progreso-${data.exportedAt.slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const doImport = async (file: File) => {
    try {
      if (!confirm('Importar sustituye el progreso actual por el del fichero. ¿Continuar?')) return
      await importData(JSON.parse(await file.text()))
      setMsg('Progreso importado.')
      window.dispatchEvent(new Event(SYNCED_EVENT))
      syncNow()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <section className={box}>
      <h2 className="text-lg">Tus datos</h2>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={doExport}>
          Exportar progreso (JSON)
        </button>
        <button className={btn} onClick={() => fileRef.current?.click()}>
          Importar progreso
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) doImport(f)
          }}
        />
        {!s.user && (
          <button
            className={btn}
            onClick={async () => {
              if (!confirm('Se borrará todo tu progreso de este dispositivo. No se puede deshacer. ¿Continuar?')) return
              await clearLocalData()
              setMsg('Datos de este dispositivo borrados.')
              window.dispatchEvent(new Event(SYNCED_EVENT))
            }}
          >
            Borrar datos de este dispositivo
          </button>
        )}
        {s.user && (
          <button
            className="rounded-lg bg-red-800 px-3 py-1.5 text-sm hover:bg-red-700"
            onClick={async () => {
              if (!confirm('Se borrará tu cuenta y todo tu progreso, en la nube y en este dispositivo. No se puede deshacer. ¿Continuar?')) return
              try {
                await deleteAccount()
                setMsg('Cuenta borrada.')
              } catch (e) {
                setMsg(e instanceof Error ? e.message : String(e))
              }
            }}
          >
            Borrar cuenta
          </button>
        )}
      </div>
      {msg && <p className="text-sm text-gray-300">{msg}</p>}
    </section>
  )
}

/**
 * Dirección pública del código fuente. Chessground y Stockfish son GPL-3.0: al distribuir la app hay que
 * ofrecer su código. Mientras el repositorio sea privado se deja en null y no se muestra el enlace.
 */
const SOURCE_URL: string | null = null

const CREDITS: { name: string; what: string; license: string; url: string }[] = [
  { name: 'Stockfish', what: 'motor de análisis', license: 'GPL-3.0', url: 'https://github.com/official-stockfish/Stockfish' },
  { name: 'Chessground', what: 'tablero', license: 'GPL-3.0', url: 'https://github.com/lichess-org/chessground' },
  { name: 'chess.js', what: 'reglas del ajedrez', license: 'BSD-2-Clause', url: 'https://github.com/jhlywa/chess.js' },
  { name: 'ts-fsrs', what: 'repaso espaciado', license: 'MIT', url: 'https://github.com/open-spaced-repetition/ts-fsrs' },
  { name: 'Dexie', what: 'base de datos local', license: 'Apache-2.0', url: 'https://github.com/dexie/Dexie.js' },
  { name: 'React, Supabase JS, Capacitor', what: 'interfaz, cuenta y app', license: 'MIT', url: 'https://github.com/facebook/react' },
  { name: 'Archivo', what: 'tipografía', license: 'OFL-1.1', url: 'https://github.com/Omnibus-Type/Archivo' },
  { name: 'Puzzles de Lichess', what: 'base de puzzles', license: 'CC0', url: 'https://database.lichess.org/#puzzles' },
  { name: 'lichess-org/chess-openings', what: 'nombres de aperturas', license: 'CC0', url: 'https://github.com/lichess-org/chess-openings' },
]

function AboutBox() {
  return (
    <section className={box}>
      <h2 className="text-lg">Acerca de y licencias</h2>
      <p className="text-sm text-gray-300">
        Jaque usa software libre y datos abiertos. Stockfish y Chessground se distribuyen bajo la licencia GNU GPL v3,
        que te da derecho a obtener, estudiar y modificar su código.
        {SOURCE_URL && (
          <>
            {' '}
            <a className="underline" href={SOURCE_URL} target="_blank" rel="noreferrer">
              Código fuente de Jaque
            </a>
            .
          </>
        )}
      </p>
      <ul className="space-y-1 text-sm">
        {CREDITS.map((c) => (
          <li key={c.name}>
            <a className="underline" href={c.url} target="_blank" rel="noreferrer">
              {c.name}
            </a>{' '}
            <span className="text-gray-400">
              — {c.what} · {c.license}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
