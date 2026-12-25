import { useState } from 'react'
import { isValidFen, type Color } from '../../lib/chess'
import { botFor } from '../../lib/bot'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
import BotGame from '../play/BotGame'
import { t } from '../../i18n'

/**
 * Juega una posición (de tus partidas, de una lección o del tablero de Análisis, MEJ-003) hasta el final contra
 * el rival de tu nivel de «Jugar» (NEW-001). No se guarda como partida: no empieza desde la posición inicial.
 */
export default function PlayVsEngine(props: Props) {
  if (!isValidFen(props.fen))
    return (
      <Notice title={t('Esta posición no es válida')} icon="games" actions={[{ label: t('Volver'), primary: true, onClick: props.onBack }]}>
        {t('Puede que el enlace esté incompleto o mal copiado.')}
      </Notice>
    )
  return <Game {...props} />
}

interface Props {
  fen: string
  color: Color
  level: number
  /** Qué se juega (una apertura). */
  title?: string
  onBack: () => void
}

function Game({ fen, color, level, title, onBack }: Props) {
  const [round, setRound] = useState(0)
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button className="btn btn-ghost -ml-2 px-2" onClick={onBack} aria-label={t('Volver')}>
          <Icon name="back" />
        </button>
        <h1 className="text-xl font-bold">{title ?? t('Juega esta posición')}</h1>
      </div>
      <BotGame
        key={round}
        startFen={fen}
        evalBar
        color={color}
        bot={botFor(level)}
        aids={{ warn: true, hint: true, undo: true }}
        endActions={() => (
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-primary min-h-12 rounded-full" onClick={() => setRound(round + 1)}>
              <Icon name="refresh" size={18} /> {t('Otra vez')}
            </button>
            <button className="btn min-h-12 rounded-full" onClick={onBack}>
              {t('Volver')}
            </button>
          </div>
        )}
      />
    </div>
  )
}
