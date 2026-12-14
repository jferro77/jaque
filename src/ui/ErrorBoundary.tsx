import { Component, type ErrorInfo, type ReactNode } from 'react'
import { reportError } from '../lib/errorReport'
import Icon from './Icon'
import { t } from '../i18n'

interface Props {
  children: ReactNode
  /** Vuelve a Inicio; sin él, el botón recarga la página en `/`. */
  onHome?: () => void
}

/**
 * Atrapa las excepciones de render de una pantalla y muestra un aviso en lugar de dejarla en blanco.
 * Se usa con `key` = pantalla actual, así al navegar se reinicia sola.
 */
export default class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[jaque] Error al mostrar la pantalla', error, info.componentStack)
    reportError('render', error)
  }

  render() {
    if (!this.state.error) return this.props.children
    const home = () => {
      this.setState({ error: null })
      if (this.props.onHome) this.props.onHome()
      else location.assign(location.pathname)
    }
    return (
      <div role="alert" className="card mx-auto max-w-lg space-y-3 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gray-700 text-coral">
          <Icon name="close" size={24} />
        </span>
        <h1 className="text-xl">{t('Algo ha fallado en esta pantalla')}</h1>
        <p className="text-sm text-gray-300">{t('Tu progreso está a salvo. Vuelve a Inicio o recarga la página para intentarlo de nuevo.')}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn btn-primary" onClick={home}>
            {t('Volver a Inicio')}
          </button>
          <button className="btn" onClick={() => location.reload()}>
            {t('Recargar')}
          </button>
        </div>
      </div>
    )
  }
}
