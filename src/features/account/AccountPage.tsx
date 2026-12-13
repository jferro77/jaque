import { authReturnUrl } from '../../lib/native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { clearLocalData, exportData, importData } from '../../lib/backup'
import { db, type LinkedAccount } from '../../lib/db'
import { connectChesscom, connectLichessUser, finishLichessConnect, GAMES_EVENT, isLichessCallback, OAUTH_KEY, refreshLinkedGames, startLichessConnect, unlinkAccount } from './links'
import { replaceRoute } from '../../lib/route'
import type { Strength } from '../../lib/strength'
import { loadStrength } from '../plan/level'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { supabase } from '../../lib/supabase'
import { removePushSubscription } from '../gamification/notify'
import { KEY as ONBOARDING_KEY } from '../onboarding/state'
import Icon, { type IconName } from '../../ui/Icon'
import { getBoardTheme, setBoardTheme, setThemePref, useThemePref, type BoardTheme, type ThemePref } from '../../ui/theme'
import { moveSound, setSoundEnabled, soundEnabled } from '../../ui/sound'
import MiniBoard from '../board/MiniBoard'
import { friendlyError } from '../../lib/format'
import ConfirmDialog from '../../ui/ConfirmDialog'
import UsernameForm from './UsernameForm'
import { deleteAccount, markLoginPending, replaceLocalWithAccount, signOut, SYNCED_EVENT, syncNow, useSyncState } from './syncStore'

const box = 'card space-y-3'
const btn = 'btn'
const primary = 'btn btn-primary'
const input = 'input'


export default function AccountPage({ onPrivacy }: { onPrivacy: () => void }) {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="page-title">Cuenta y ajustes</h1>
      <AccountBox onPrivacy={onPrivacy} />
      <AppearanceBox />
      <LinksBox />
      <DataBox />
      <AboutBox onPrivacy={onPrivacy} />
    </div>
  )
}

const THEMES: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Como el sistema', icon: 'contrast' },
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'dark', label: 'Oscuro', icon: 'moon' },
]

const BOARDS: { id: BoardTheme; label: string; light: string; dark: string }[] = [
  { id: 'slate', label: 'Pizarra', light: '#e9eaf1', dark: '#8796c4' },
  { id: 'wood', label: 'Madera', light: '#edd6b0', dark: '#a97a52' },
  { id: 'sea', label: 'Mar', light: '#e3f0ee', dark: '#5f9ea0' },
]

function AppearanceBox() {
  const pref = useThemePref()
  const [board, setBoard] = useState(getBoardTheme)
  const [sound, setSound] = useState(soundEnabled)
  return (
    <section className={box}>
      <h2 className="text-lg">Apariencia</h2>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tema">
        {THEMES.map((t) => (
          <button key={t.id} role="radio" aria-checked={pref === t.id} className="chip" onClick={() => setThemePref(t.id)}>
            <Icon name={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </div>
      <h3 className="font-semibold">Tablero</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colores del tablero">
        {BOARDS.map((b) => (
          <button
            key={b.id}
            role="radio"
            aria-checked={board === b.id}
            className={`flex flex-col items-center gap-1 rounded-[14px] border-2 p-2 text-sm font-bold ${board === b.id ? 'border-brand bg-brand-soft' : 'border-gray-700'}`}
            onClick={() => {
              setBoardTheme(b.id)
              setBoard(b.id)
            }}
          >
            <span style={{ '--board-light': b.light, '--board-dark': b.dark } as React.CSSProperties}>
              <MiniBoard fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w" size={80} />
            </span>
            {b.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 font-semibold">
        <input
          type="checkbox"
          className="h-5 w-5 accent-[var(--color-brand)]"
          checked={sound}
          onChange={(e) => {
            setSoundEnabled(e.target.checked)
            setSound(e.target.checked)
            moveSound()
          }}
        />
        Sonido de las jugadas
      </label>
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

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1C42.7 36.8 45 31.2 45 24.5z" />
      <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.3v5.7A22 22 0 0 0 24 46z" />
      <path fill="#FBBC05" d="M11.7 28.2a13.2 13.2 0 0 1 0-8.4v-5.7H4.3a22 22 0 0 0 0 19.8z" />
      <path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.3 14.1l7.4 5.7c1.7-5.2 6.6-9.1 12.3-9.1z" />
    </svg>
  )
}

function AccountBox({ onPrivacy }: { onPrivacy: () => void }) {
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
      markLoginPending('email')
      const { error } = await supabase!.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: authReturnUrl() },
      })
      setMsg(error ? friendlyError(error, { fallback: 'No se pudo enviar el enlace. Inténtalo de nuevo.' }) : 'Te hemos enviado un enlace. Ábrelo en este dispositivo para entrar.')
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
          onClick={() => {
            markLoginPending('google')
            supabase!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authReturnUrl() } })
          }}
        >
          <GoogleLogo />
          Entrar con Google
        </button>
        {msg && <p className="text-sm text-gray-300">{msg}</p>}
        <p className="text-xs text-gray-400">
          Al entrar guardamos tu correo y tu progreso para sincronizarlo.{' '}
          <PrivacyLink onClick={onPrivacy} />
        </p>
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
  const [strength, setStrength] = useState<Strength | null>(null)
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
    const saved = JSON.parse(sessionStorage.getItem(OAUTH_KEY) ?? 'null') as { state: string; verifier: string } | null
    sessionStorage.removeItem(OAUTH_KEY)
    const code = params.get('code')
    void Promise.resolve().then(() =>
      run('lichess', async () => {
        if (!saved || !code || params.get('state') !== saved.state)
          throw new Error(params.get('error') === 'access_denied' ? 'Has cancelado la conexión con Lichess.' : 'La conexión con Lichess no se pudo completar.')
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
      <h2 className="text-lg">Lichess y Chess.com</h2>
      <p className="text-sm text-gray-300">
        Con tu usuario importamos tu rating y tus partidas.
      </p>
      {strength?.fromGames && (
        <p className="rounded-lg bg-gray-900 p-3">
          Nivel estimado: <strong>{strength.level.name}</strong> <span className="text-sm text-gray-400">(≈{strength.rating})</span>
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
        <div className="space-y-1.5">
          <UsernameForm site="lichess" busy={busy === 'lichess'} disabled={!!busy} label="Conectar Lichess" onConnect={connectLi} />
          <button className="text-sm font-semibold text-brand underline-offset-4 hover:underline" onClick={() => startLichessConnect()}>
            O entrar con tu cuenta de Lichess
          </button>
        </div>
      )}
      {!chesscom && <UsernameForm site="chesscom" busy={busy === 'chesscom'} disabled={!!busy} label="Conectar Chess.com" onConnect={connectCc} />}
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

type DataAsk = 'import' | 'clear' | 'delete' | null

function DataBox() {
  const s = useSyncState()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [ask, setAsk] = useState<DataAsk>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const close = () => {
    setAsk(null)
    setPendingFile(null)
  }

  const doExport = async () => {
    const data = await exportData()
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `jaque-progreso-${data.exportedAt.slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const doImport = async () => {
    const file = pendingFile
    close()
    if (!file) return
    try {
      let json: unknown
      try {
        json = JSON.parse(await file.text())
      } catch {
        throw new Error('El fichero no es una copia de seguridad de Jaque.')
      }
      await importData(json)
      setMsg('Progreso importado y fusionado con el actual.')
      window.dispatchEvent(new Event(SYNCED_EVENT))
      syncNow()
    } catch (e) {
      setMsg(friendlyError(e, { fallback: 'No se pudo importar el fichero.' }))
    }
  }

  const doClear = async () => {
    await clearLocalData()
    close()
    setMsg(s.user ? 'Quitado de este dispositivo. Tu cuenta lo conserva y volverá a bajar en la próxima sincronización.' : 'Datos de este dispositivo borrados.')
    window.dispatchEvent(new Event(SYNCED_EVENT))
  }

  const doDelete = async () => {
    try {
      await deleteAccount()
      close()
      setMsg('Cuenta borrada.')
    } catch (e) {
      close()
      setMsg(friendlyError(e, { fallback: 'No se pudo borrar la cuenta. Inténtalo de nuevo.' }))
    }
  }

  return (
    <section className={box}>
      <h2 className="text-lg">Tus datos</h2>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={doExport}>
          <Icon name="download" size={18} />
          Exportar progreso
        </button>
        <button className={btn} onClick={() => fileRef.current?.click()}>
          <Icon name="upload" size={18} />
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
            if (!f) return
            setPendingFile(f)
            setAsk('import')
          }}
        />
        <button className={btn} onClick={() => setAsk('clear')}>
          <Icon name="trash" size={18} />
          Borrar datos de este dispositivo
        </button>
        {s.user && (
          <button className="btn btn-danger" onClick={() => setAsk('delete')}>
            <Icon name="trash" size={18} />
            Borrar cuenta
          </button>
        )}
      </div>
      {msg && (
        <p className="text-sm text-gray-300" role="status">
          {msg}
        </p>
      )}

      <ConfirmDialog
        open={ask === 'import'}
        title="¿Importar este progreso?"
        icon="upload"
        confirmLabel="Importar"
        onConfirm={doImport}
        onClose={close}
      >
        <p>Se suma al que ya tienes: no se borra nada. Si algo está en los dos, se queda lo más reciente.</p>
        {pendingFile && <p className="truncate text-xs text-gray-400">{pendingFile.name}</p>}
      </ConfirmDialog>

      <ConfirmDialog
        open={ask === 'clear'}
        title="¿Borrar los datos de este dispositivo?"
        destructive
        confirmLabel={s.user ? 'Quitar de aquí' : 'Borrar'}
        onConfirm={doClear}
        onClose={close}
        extra={
          !s.user && (
            <button className="btn w-full" onClick={doExport}>
              <Icon name="download" size={18} />
              Exportar antes
            </button>
          )
        }
      >
        {s.user ? (
          <p>Se quita de este dispositivo, pero <strong>tu cuenta lo conserva</strong>: volverá a bajar en la próxima sincronización.</p>
        ) : (
          <p>
            Tu progreso solo está aquí: <strong>no se puede deshacer</strong>. Exporta una copia antes si quieres guardarlo.
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={ask === 'delete'}
        title="¿Borrar tu cuenta?"
        destructive
        typeToConfirm="BORRAR"
        confirmLabel="Borrar cuenta"
        onConfirm={doDelete}
        onClose={close}
      >
        <p>
          Se borra tu cuenta y todo tu progreso, en la nube y en este dispositivo. <strong>No se puede deshacer.</strong>
        </p>
      </ConfirmDialog>
    </section>
  )
}

/**
 * Dirección pública del código fuente (`VITE_SOURCE_URL`). Chessground y Stockfish son GPL-3.0: al distribuir
 * la app hay que ofrecer su código. Basta con poner la URL del repositorio público en la variable de entorno.
 */
const SOURCE_URL = import.meta.env.VITE_SOURCE_URL?.trim() || null

/** Enlace a la pantalla Privacidad con aspecto de enlace (va por el historial de la app). */
export function PrivacyLink({ onClick, label = 'Política de privacidad' }: { onClick: () => void; label?: string }) {
  return (
    <a
      className="underline"
      href="?v=privacy"
      onClick={(e) => {
        e.preventDefault()
        onClick()
      }}
    >
      {label}
    </a>
  )
}

const CREDITS: { name: string; what: string; license: string; url: string }[] = [
  { name: 'Stockfish', what: 'motor de análisis', license: 'GPL-3.0', url: 'https://github.com/official-stockfish/Stockfish' },
  { name: 'Chessground', what: 'tablero', license: 'GPL-3.0', url: 'https://github.com/lichess-org/chessground' },
  { name: 'chess.js', what: 'reglas del ajedrez', license: 'BSD-2-Clause', url: 'https://github.com/jhlywa/chess.js' },
  { name: 'ts-fsrs', what: 'repaso espaciado', license: 'MIT', url: 'https://github.com/open-spaced-repetition/ts-fsrs' },
  { name: 'Dexie', what: 'base de datos local', license: 'Apache-2.0', url: 'https://github.com/dexie/Dexie.js' },
  { name: 'React, Supabase JS, Capacitor', what: 'interfaz, cuenta y app', license: 'MIT', url: 'https://github.com/facebook/react' },
  { name: 'Nunito', what: 'tipografía', license: 'OFL-1.1', url: 'https://github.com/googlefonts/nunito' },
  { name: 'Puzzles de Lichess', what: 'base de puzzles', license: 'CC0', url: 'https://database.lichess.org/#puzzles' },
  { name: 'lichess-org/chess-openings', what: 'nombres de aperturas', license: 'CC0', url: 'https://github.com/lichess-org/chess-openings' },
]

function AboutBox({ onPrivacy }: { onPrivacy: () => void }) {
  return (
    <section className={box}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg">Acerca de y licencias</h2>
        <button className="btn btn-ghost min-h-9 px-2 text-sm" onClick={onPrivacy}>
          <Icon name="lock" size={16} />
          Privacidad
        </button>
      </div>
      <p className="text-sm text-gray-300">
        Jaque usa software libre y datos abiertos. Stockfish y Chessground se distribuyen bajo la licencia GNU GPL v3,
        que te da derecho a obtener, estudiar y modificar su código.
        {SOURCE_URL ? (
          <>
            {' '}
            <a className="underline" href={SOURCE_URL} target="_blank" rel="noreferrer">
              Código fuente de Jaque
            </a>
            .
          </>
        ) : (
          // TODO(legal): definir VITE_SOURCE_URL al publicar el repositorio. Mientras tanto, el código se ofrece a
          // petición por el correo de contacto de la ficha de la tienda (no hay correo propio en la app todavía).
          ' Puedes pedirnos el código fuente completo de Jaque escribiendo al correo de contacto que aparece en la ficha de la app en la tienda.'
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
