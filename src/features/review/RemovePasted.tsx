import { useState } from 'react'
import { t } from '../../i18n'
import ConfirmDialog from '../../ui/ConfirmDialog'
import Icon from '../../ui/Icon'
import { removePasted } from './pasteStore'

/** Quitar una partida pegada (las importadas volverían solas). */
export default function RemovePasted({ id, onDone }: { id: string; onDone: () => void }) {
  const [ask, setAsk] = useState(false)
  return (
    <>
      <button className="btn btn-ghost min-h-10 px-2" aria-label={t('Quitar esta partida')} title={t('Quitar esta partida')} onClick={() => setAsk(true)}>
        <Icon name="trash" size={18} />
      </button>
      <ConfirmDialog
        open={ask}
        destructive
        title={t('¿Quitar esta partida?')}
        confirmLabel={t('Quitar')}
        onClose={() => setAsk(false)}
        onConfirm={async () => {
          await removePasted(id)
          setAsk(false)
          onDone()
        }}
      >
        <p>{t('Se borran también su análisis y sus ejercicios.')}</p>
      </ConfirmDialog>
    </>
  )
}
