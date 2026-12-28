import { Component, type ErrorInfo, type ReactNode } from 'react'
import { reportError } from '../lib/errorReport'
import { recoverPart, refreshApp } from '../lib/staleApp'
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
export default class ErrorBoundary extends Component<Props, { error: Error | null; updating: boolean }> {
  state = { error: null as Error | null, updating: false }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[jaque] Error al mostrar la pantalla', error, info.componentStack)
    reportError('render', error)
    // La app se quedó antigua mientras estaba abierta: se pone al día sola y vuelve a esta misma pantalla.
    if (recoverPart(error)) this.setState({ updating: true })
  }

  render() {
    if (!this.state.error) return this.props.children
    if (this.state.updating) return <p role="status" className="text-gray-400">{t('Poniendo la app al día…')}</p>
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
          <button className="btn" onClick={() => void refreshApp()}>
            {t('Recargar')}
          </button>
        </div>
      </div>
    )
  }
}
