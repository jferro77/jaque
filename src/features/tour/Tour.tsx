import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../../i18n'
import { tabOf, type View } from '../../lib/route'
import Coach from '../../ui/Coach'
import Icon from '../../ui/Icon'
import { trapFocus } from '../../ui/focus'
import { GameButton } from '../../ui/game'
import { confetti, juice } from '../../ui/juice'
import { cardAt, holeFor, scrollNeeded, trimHole, type Area, type Box } from './layout'
import { CHAPTERS, stepsOf, type TourId } from './steps'
import { chapterSeen } from './state'

interface Place {
  hole: Box | null
  nav: Box | null
  card: { x: number; y: number }
}

/** El primer elemento visible con ese `data-tour` (el menú lateral y la barra inferior comparten nombre). */
function findTarget(names: string[]): HTMLElement | null {
  for (const name of names)
    for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) return el
    }
  return null
}

const boxOf = (el: HTMLElement): Box => {
  const r = el.getBoundingClientRect()
  return { x: r.x, y: r.y, w: r.width, h: r.height }
}

/**
 * Tutorial: recorre las pantallas reales de la app con una zona iluminada y la explicación del entrenador.
 * `quick` es el corto de la primera vez; el completo va por capítulos (`all`, todos seguidos).
 * Lo de detrás no se puede pulsar mientras tanto. `backRef` recibe el «atrás» de Android.
 */
export default function Tour({ id, onShow, onClose: close, backRef }: { id: TourId; onShow: (v: View) => void; onClose: (to: 'home' | 'guide') => void; backRef: { current: (() => void) | null } }) {
  const quick = id === 'quick'
  const steps = useMemo(() => stepsOf(id), [id])
  const onClose = useCallback(() => close(quick ? 'home' : 'guide'), [close, quick])
  const [i, setI] = useState(0)
  const [place, setPlace] = useState<Place | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const step = steps[i]
  const last = i === steps.length - 1
  /** Barra de pasos: los del capítulo en curso. */
  const chapter = CHAPTERS.find((c) => c.id === step.chapter)
  const part = chapter?.steps ?? steps
  const at = part.findIndex((s) => s.id === step.id)

  const show = useRef(onShow)
  useEffect(() => {
    show.current = onShow
  })

  const back = useCallback(() => (i > 0 ? setI(i - 1) : onClose()), [i, onClose])
  const next = useCallback(() => {
    // Capítulo terminado: marcado en la lista.
    const closed = steps[i].chapter && steps[i].chapter !== steps[i + 1]?.chapter ? steps[i].chapter : undefined
    if (closed) chapterSeen(closed)
    if (closed || (quick && i + 1 === steps.length - 1)) {
      juice('star')
      if (last || quick) void confetti('small')
    }
    if (last) return onClose()
    setI(i + 1)
  }, [i, last, onClose, quick, steps])

  useEffect(() => {
    show.current(steps[i].view)
    window.scrollTo(0, 0)
    title.current?.focus({ preventScroll: true })
  }, [i, steps])

  // La pantalla de detrás carga y cambia de tamaño: se mide en cada fotograma y solo se repinta si algo se movió.
  useLayoutEffect(() => {
    let raf = 0
    let prev = ''
    const measure = () => {
      raf = requestAnimationFrame(measure)
      if (!card.current) return
      const { target, view } = steps[i]
      const bar = findTarget(['navbar'])
      const area: Area = {
        vw: document.documentElement.clientWidth,
        top: findTarget(['header'])?.getBoundingClientRect().bottom ?? 0,
        bottom: bar?.getBoundingClientRect().top ?? window.innerHeight,
        card: { w: card.current.offsetWidth, h: card.current.offsetHeight },
      }
      const el = target ? findTarget(target) : null
      const pinned = !!el?.closest('nav')
      if (el && !pinned) {
        const dy = scrollNeeded(boxOf(el), area)
        if (dy) window.scrollBy({ top: dy, behavior: 'instant' })
      }
      const full = el ? holeFor(boxOf(el), area, pinned) : null
      const at = cardAt(full, area, pinned && !bar)
      const hole = full && !pinned ? trimHole(full, { ...at, ...area.card }) : full
      // La pestaña de la pantalla también se ilumina, para aprender dónde está.
      const tab = target && !pinned ? findTarget([`nav-${tabOf(view.name)}`, 'nav-more']) : null
      const now: Place = { hole, nav: tab && boxOf(tab), card: at }
      const key = JSON.stringify(now)
      if (key !== prev) {
        prev = key
        setPlace(now)
      }
    }
    measure()
    return () => cancelAnimationFrame(raf)
  }, [i, steps])

  useEffect(() => {
    backRef.current = back
    return () => {
      backRef.current = null
    }
  }, [back, backRef])

  // Teclado: en captura, para que los atajos de la pantalla de detrás no se disparen.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      e.stopImmediatePropagation()
      if (e.key === 'Escape') onClose()
      else if (e.key === 'Tab') trapFocus(e, card.current)
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft' && i > 0) back()
    }
    window.addEventListener('keydown', on, true)
    return () => window.removeEventListener('keydown', on, true)
  }, [back, next, i, onClose])

  // La página de detrás no se desplaza con la rueda (el dedo, con `touch-none`).
  useEffect(() => {
    const el = root.current
    const stop = (e: WheelEvent) => e.preventDefault()
    el?.addEventListener('wheel', stop, { passive: false })
    return () => el?.removeEventListener('wheel', stop)
  }, [])

  const holes = [place?.hole, place?.nav].filter((b): b is Box => !!b)
  return createPortal(
    <div ref={root} className="fixed inset-0 z-[55] touch-none" data-testid="tour">
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <mask id="tour-mask">
          <rect width="100%" height="100%" fill="#fff" />
          {holes.map((b, k) => (
            <rect key={k} x={b.x} y={b.y} width={b.w} height={b.h} rx="14" fill="#000" />
          ))}
        </mask>
        <rect width="100%" height="100%" fill="rgb(5 4 14 / 0.74)" mask="url(#tour-mask)" />
      </svg>
      {holes.map((b, k) => (
        <span
          key={`${i}-${k}`}
          className="pointer-events-none absolute animate-fade rounded-[14px] border-2 border-brand shadow-[0_0_24px_-4px_var(--color-brand)]"
          style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
          aria-hidden="true"
        />
      ))}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        data-step={step.id}
        className="card absolute w-[min(400px,calc(100%-24px))] space-y-3 transition-[left,top] duration-300 motion-reduce:transition-none"
        style={place ? { left: place.card.x, top: place.card.y } : { visibility: 'hidden' }}
      >
        <div className="flex items-start gap-3">
          <Coach key={step.id} mood={step.mood} size={64} className="shrink-0 animate-pop" />
          <div className="min-w-0 flex-1">
            {chapter && (
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                {chapter.title} · {at + 1}/{part.length}
              </p>
            )}
            <h2 id="tour-title" ref={title} tabIndex={-1} className="font-display text-xl font-extrabold leading-tight outline-none">
              {step.title}
            </h2>
            <p id="tour-text" className="mt-1 text-[15px] leading-snug text-gray-300">
              {step.text}
            </p>
          </div>
        </div>
        <div className="flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1} aria-label={t('Paso {n} de {total}', { n: i + 1, total: steps.length })}>
          {part.map((s, k) => (
            <span key={s.id} className={`h-1.5 flex-1 rounded-full transition-colors ${k <= at ? 'bg-brand' : 'bg-gray-700'}`} />
          ))}
        </div>
        <div className="flex items-center gap-2">
          {!last && (
            <button className="btn btn-ghost mr-auto min-h-11 px-3 text-sm" onClick={onClose}>
              {t('Saltar')}
            </button>
          )}
          {i > 0 && (
            <button className="btn min-h-11 px-3" onClick={back} aria-label={t('Paso anterior')}>
              <Icon name="back" size={20} />
            </button>
          )}
          {last && quick && (
            <button className="btn min-h-11 px-3" onClick={() => close('guide')}>
              {t('Verlo todo')}
            </button>
          )}
          <GameButton className={last ? 'flex-1' : ''} onClick={next}>
            {last ? (quick ? t('Empezar') : t('¡Listo!')) : quick && i === 0 ? t('Vamos') : t('Siguiente')}
          </GameButton>
        </div>
      </div>
    </div>,
    document.body,
  )
}
