import { useEffect, useRef, useState } from 'react'
import Icon, { type IconName } from './Icon'
import { canShare, copyText, shareText } from '../lib/share'
import { t } from '../i18n'

/**
 * MEJ-004: botón «Compartir» con un menú de tres fichas: copiar FEN, copiar PGN y compartir (hoja del sistema con
 * `navigator.share`; si no la hay, copia el PGN). `pgn` se calcula al pulsar.
 */
export default function ShareMenu({ fen, pgn, title }: { fen: string; pgn: () => string; title: string }) {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState<{ ok: boolean; text: string } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', out)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', out)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => setDone(null), 1800)
    return () => clearTimeout(id)
  }, [done])

  const run = async (what: 'fen' | 'pgn' | 'share') => {
    setOpen(false)
    if (what === 'share') {
      const r = await shareText(pgn(), title)
      setDone(r === 'copied' ? { ok: true, text: t('PGN copiado') } : r === 'failed' ? { ok: false, text: t('No se pudo copiar') } : null)
      return
    }
    const ok = await copyText(what === 'fen' ? fen : pgn())
    setDone(!ok ? { ok: false, text: t('No se pudo copiar') } : { ok: true, text: what === 'fen' ? t('FEN copiado') : t('PGN copiado') })
  }
  const item = (what: 'fen' | 'pgn' | 'share', icon: IconName, label: string, color: string) => (
    <button
      role="menuitem"
      className="flex flex-col items-center gap-1 rounded-[14px] p-2 text-xs font-extrabold transition-transform hover:bg-gray-700 active:scale-[0.96]"
      onClick={() => void run(what)}
    >
      <span className="grid h-11 w-11 place-items-center rounded-full text-gray-900" style={{ background: color }} aria-hidden="true">
        <Icon name={icon} size={22} />
      </span>
      {label}
    </button>
  )
  return (
    <div ref={box} className="relative inline-block">
      <button className="btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="share" size={18} /> {t('Compartir')}
      </button>
      {open && (
        <div
          role="menu"
          aria-label={t('Compartir')}
          className={`absolute left-0 top-full z-30 mt-2 grid w-max gap-1 rounded-[18px] bg-gray-800 p-2 shadow-2xl ring-1 ring-gray-700 animate-pop ${canShare() ? 'grid-cols-3' : 'grid-cols-2'}`}
        >
          {item('fen', 'copy', t('Copiar FEN'), 'var(--color-analysis)')}
          {item('pgn', 'copy', t('Copiar PGN'), 'var(--color-calc)')}
          {canShare() && item('share', 'share', t('Compartir'), 'var(--color-brand)')}
        </div>
      )}
      {done && (
        <span
          role="status"
          className={`absolute left-0 top-full z-30 mt-2 flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-extrabold text-gray-900 shadow-lg animate-pop ${done.ok ? 'bg-ok' : 'bg-coral'}`}
        >
          <Icon name={done.ok ? 'check' : 'close'} size={16} /> {done.text}
        </span>
      )}
    </div>
  )
}
