import { authReturnUrl } from '../../../lib/native'
import { useState } from 'react'
import { getSupabase } from '../../../lib/supabase'
import { removePushSubscription } from '../../gamification/notify'
import { friendlyError } from '../../../lib/format'
import { markLoginPending, replaceLocalWithAccount, signOut, syncNow, useSyncState } from '../syncStore'
import { box, btn, primary, input } from './styles'
import { PrivacyLink } from './AboutSection'
import { getLang, locale, t } from '../../../i18n'
import { SectionHead } from '../../../ui/kit'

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

/** Sesión: entrar (enlace por correo o Google), estado de la sincronización y cerrar sesión. */
export default function SessionSection({ onPrivacy }: { onPrivacy: () => void }) {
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
        <SectionHead icon="lock" color="var(--color-strategy)">{t('Modo local')}</SectionHead>
        <p className="text-sm text-gray-300">
          {t('Tu progreso se guarda solo en este dispositivo. La cuenta y la sincronización entre dispositivos se activan cuando la app se configura con Supabase (ver')} <code>docs/supabase.md</code>).
        </p>
      </section>
    )
  }

  if (!s.user) {
    const sendLink = async () => {
      setMsg(null)
      markLoginPending('email')
      const { error } = await (await getSupabase())!.auth.signInWithOtp({
        email,
        // `lang`: el correo sale en ese idioma (supabase/templates/); solo cuenta al crear la cuenta, luego lo mantiene syncStore.
        options: { emailRedirectTo: authReturnUrl(), data: { lang: getLang() } },
      })
      setMsg(error ? friendlyError(error, { fallback: t('No se pudo enviar el enlace. Inténtalo de nuevo.') }) : t('Te hemos enviado un enlace. Ábrelo en este dispositivo para entrar. Si no lo ves, mira en la carpeta de spam.'))
    }
    return (
      <section className={box}>
        <SectionHead icon="cloud" color="var(--color-brand)">{t('Entra para guardar tu progreso en la nube')}</SectionHead>
        <p className="text-sm text-gray-300">
          {t('Con una cuenta, tu progreso se sincroniza entre el móvil y el ordenador. Lo que ya has hecho en este dispositivo se añade a tu cuenta.')}
        </p>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            sendLink()
          }}
        >
          <input className={`${input} flex-1`} type="email" required aria-label={t('Tu correo electrónico')} autoComplete="email" name="email" placeholder={t('tu@correo.com')} value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className={primary}>{t('Enviar enlace de acceso')}</button>
        </form>
        <button
          className={btn}
          onClick={() => {
            markLoginPending('google')
            getSupabase().then((supabase) => supabase!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authReturnUrl() } }))
          }}
        >
          <GoogleLogo />
          {t('Entrar con Google')}
        </button>
        {msg && <p className="text-sm text-gray-300">{msg}</p>}
        <p className="text-xs text-gray-400">
          {t('Al entrar guardamos tu correo y tu progreso para sincronizarlo.')}{' '}
          <PrivacyLink onClick={onPrivacy} />
        </p>
      </section>
    )
  }

  const statusText = {
    idle: s.lastSync ? t('Sincronizado a las {time}', { time: new Date(s.lastSync).toLocaleTimeString(locale()) }) : t('Listo'),
    syncing: t('Sincronizando…'),
    error: t('Error al sincronizar: {error}', { error: s.error ?? '' }),
    offline: t('Sin conexión: los cambios se subirán al volver a conectarte.'),
    'other-account': '',
  }[s.status]

  return (
    <section className={box}>
      <SectionHead icon="account" color="var(--color-brand)">{t('Tu cuenta')}</SectionHead>
      <p className="text-sm text-gray-300">{s.user.email}</p>
      {s.status === 'other-account' ? (
        <div className="space-y-2 rounded-lg bg-amber-900/40 p-3 text-sm">
          <p>{t('Los datos de este dispositivo pertenecen a otra cuenta. Para usar esta, hay que borrarlos de aquí (siguen en la otra cuenta).')}</p>
          <div className="flex gap-2">
            <button className={primary} onClick={() => replaceLocalWithAccount()}>
              {t('Borrar de este dispositivo y descargar mi progreso')}
            </button>
            <button className={btn} onClick={() => leave(false)}>
              {t('Cerrar sesión')}
            </button>
          </div>
        </div>
      ) : (
        <p className={`text-sm ${s.status === 'error' ? 'text-red-400' : 'text-gray-400'}`}>{statusText}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={btn} disabled={s.status === 'syncing'} onClick={() => syncNow()}>
          {t('Sincronizar ahora')}
        </button>
        <button className={btn} aria-expanded={askLeave} onClick={() => setAskLeave(!askLeave)}>
          {t('Cerrar sesión')}
        </button>
      </div>
      {askLeave && (
        <div className="space-y-2 rounded-lg bg-gray-900 p-3 text-sm" role="group" aria-label={t('Cerrar sesión')}>
          <p>{t('Tu progreso ya está guardado en tu cuenta. ¿Qué hacemos con la copia de este dispositivo?')}</p>
          <div className="flex flex-wrap gap-2">
            <button className={btn} disabled={leaving} onClick={() => leave(false)}>
              {t('Mantenerla aquí')}
            </button>
            <button className={btn} disabled={leaving} onClick={() => leave(true)}>
              {t('Borrarla de este dispositivo')}
            </button>
            <button className={btn} disabled={leaving} onClick={() => setAskLeave(false)}>
              {t('Cancelar')}
            </button>
          </div>
          <p className="text-xs text-gray-400">{t('Bórrala si el dispositivo es compartido.')}</p>
        </div>
      )}
    </section>
  )
}
