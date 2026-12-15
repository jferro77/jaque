import { useRef, useState } from 'react'
import { clearLocalData, exportData, importData } from '../../../lib/backup'
import Icon from '../../../ui/Icon'
import { friendlyError } from '../../../lib/format'
import ConfirmDialog from '../../../ui/ConfirmDialog'
import { deleteAccount, SYNCED_EVENT, syncNow, useSyncState } from '../syncStore'
import { box, btn } from './styles'
import { LESSONS } from '../../../content/lessons'
import { downloadAll, offlineDownloadAvailable, offlineDownloadedAt } from '../offline'
import { locale, t } from '../../../i18n'
import { SectionHead } from '../../../ui/kit'

type DataAsk = 'import' | 'clear' | 'delete' | null

/** Tus datos: descargar para usar sin conexión, exportar, importar y borrar. */
export default function DataSection() {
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
        throw new Error(t('El fichero no es una copia de seguridad de Jaque.'))
      }
      await importData(json)
      setMsg(t('Progreso importado y fusionado con el actual.'))
      window.dispatchEvent(new Event(SYNCED_EVENT))
      syncNow()
    } catch (e) {
      setMsg(friendlyError(e, { fallback: t('No se pudo importar el fichero.') }))
    }
  }

  const doClear = async () => {
    await clearLocalData()
    close()
    setMsg(s.user ? t('Quitado de este dispositivo. Tu cuenta lo conserva y volverá a bajar en la próxima sincronización.') : t('Datos de este dispositivo borrados.'))
    window.dispatchEvent(new Event(SYNCED_EVENT))
  }

  const doDelete = async () => {
    try {
      await deleteAccount()
      close()
      setMsg(t('Cuenta borrada.'))
    } catch (e) {
      close()
      setMsg(friendlyError(e, { fallback: t('No se pudo borrar la cuenta. Inténtalo de nuevo.') }))
    }
  }

  return (
    <section className={box}>
      <SectionHead icon="download" color="var(--color-endgames)">{t('Tus datos')}</SectionHead>
      {offlineDownloadAvailable() && <OfflineDownload />}
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={doExport}>
          <Icon name="download" size={18} />
          {t('Exportar progreso')}
        </button>
        <button className={btn} onClick={() => fileRef.current?.click()}>
          <Icon name="upload" size={18} />
          {t('Importar progreso')}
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
          {t('Borrar datos de este dispositivo')}
        </button>
        {s.user && (
          <button className="btn btn-danger" onClick={() => setAsk('delete')}>
            <Icon name="trash" size={18} />
            {t('Borrar cuenta')}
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
        title={t('¿Importar este progreso?')}
        icon="upload"
        confirmLabel={t('Importar')}
        onConfirm={doImport}
        onClose={close}
      >
        <p>{t('Se suma al que ya tienes: no se borra nada. Si algo está en los dos, se queda lo más reciente.')}</p>
        {pendingFile && <p className="truncate text-xs text-gray-400">{pendingFile.name}</p>}
      </ConfirmDialog>

      <ConfirmDialog
        open={ask === 'clear'}
        title={t('¿Borrar los datos de este dispositivo?')}
        destructive
        confirmLabel={s.user ? t('Quitar de aquí') : t('Borrar')}
        onConfirm={doClear}
        onClose={close}
        extra={
          !s.user && (
            <button className="btn w-full" onClick={doExport}>
              <Icon name="download" size={18} />
              {t('Exportar antes')}
            </button>
          )
        }
      >
        {s.user ? (
          <p>{t('Se quita de este dispositivo, pero')} <strong>{t('tu cuenta lo conserva')}</strong>{t(': volverá a bajar en la próxima sincronización.')}</p>
        ) : (
          <p>
            {t('Tu progreso solo está aquí:')} <strong>{t('no se puede deshacer')}</strong>{t('. Exporta una copia antes si quieres guardarlo.')}
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={ask === 'delete'}
        title={t('¿Borrar tu cuenta?')}
        destructive
        typeToConfirm="BORRAR"
        confirmLabel={t('Borrar cuenta')}
        onConfirm={doDelete}
        onClose={close}
      >
        <p>
          {t('Se borra tu cuenta y todo tu progreso, en la nube y en este dispositivo.')} <strong>{t('No se puede deshacer.')}</strong>
        </p>
      </ConfirmDialog>
    </section>
  )
}

/** Precarga lecciones, repertorios y motor para usar la app sin conexión. */
function OfflineDownload() {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [state, setState] = useState<{ ok: boolean; text: string } | null>(() => {
    const at = offlineDownloadedAt()
    return at ? { ok: true, text: t('Descargado el {date}.', { date: new Date(at).toLocaleDateString(locale()) }) } : null
  })
  const busy = progress !== null && progress.done < progress.total
  const start = async () => {
    setState(null)
    setProgress({ done: 0, total: 1 })
    try {
      await downloadAll((done, total) => setProgress({ done, total }))
      setState({ ok: true, text: t('Listo: las lecciones y el motor ya funcionan sin conexión.') })
    } catch (e) {
      setState({ ok: false, text: friendlyError(e, { fallback: t('No se pudo descargar todo. Inténtalo de nuevo.') }) })
    } finally {
      setProgress(null)
    }
  }
  const pct = progress ? Math.round((progress.done / progress.total) * 100) : 0
  return (
    <div className="space-y-2 rounded-[14px] bg-gray-900 p-3">
      <button className={btn} disabled={busy} onClick={start}>
        <Icon name="download" size={18} />
        {busy ? t('Descargando…') : t('Descargar todo para usar sin conexión')}
      </button>
      <p className="text-sm text-gray-400">Las {LESSONS.length} lecciones, los repertorios y el motor de análisis (≈3 MB).</p>
      {progress && (
        <div
          className="h-2 overflow-hidden rounded-full bg-gray-700"
          role="progressbar"
          aria-label={t('Descarga para usar sin conexión')}
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.done}
        >
          <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      )}
      {state && (
        <p role="status" className={`text-sm ${state.ok ? 'text-ok' : 'text-coral'}`}>
          {state.text}
        </p>
      )}
    </div>
  )
}
