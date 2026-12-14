import { useId, useState } from 'react'
import { usernameProblem } from '../../lib/external'
import { friendlyError } from '../../lib/format'
import { t } from '../../i18n'

const SITE_NAME = { lichess: 'Lichess', chesscom: 'Chess.com' } as const

/**
 * Campo de usuario de Lichess o Chess.com con su botón. Valida el usuario antes de llamar a la API, explica el
 * error debajo del campo (también los de red, en español) y no deja pulsar con el campo vacío.
 */
export default function UsernameForm({
  site,
  busy,
  disabled,
  label,
  buttonClass = 'btn',
  onConnect,
}: {
  site: keyof typeof SITE_NAME
  /** Esta conexión está en marcha. */
  busy: boolean
  /** Hay otra operación en marcha. */
  disabled?: boolean
  label: string
  buttonClass?: string
  onConnect: (username: string) => Promise<void>
}) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const errId = useId()
  const name = SITE_NAME[site]

  const submit = async () => {
    const problem = usernameProblem(value)
    if (problem) return setError(problem)
    setError(null)
    try {
      await onConnect(value.trim())
      setValue('')
    } catch (e) {
      setError(friendlyError(e, { site: name }))
    }
  }

  return (
    <form
      className="min-w-0 space-y-1"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        void submit()
      }}
    >
      {/* B-04: en pantallas estrechas el campo ocupa todo el ancho y el botón pasa debajo. */}
      <div className="flex flex-wrap gap-2">
        <input
          className="input min-w-0 flex-[1_1_13rem]"
          placeholder={t('Usuario de {site}', { site: name })}
          aria-label={t('Usuario de {site}', { site: name })}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError(null)
          }}
        />
        <button className={`${buttonClass} flex-[1_0_auto] sm:flex-none`} disabled={busy || !!disabled || !value.trim()}>
          {busy ? 'Conectando…' : label}
        </button>
      </div>
      {error && (
        <p id={errId} role="alert" className="text-sm font-semibold text-coral">
          {error}
        </p>
      )}
    </form>
  )
}
