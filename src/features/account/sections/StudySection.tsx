import { useEffect, useState } from 'react'
import Icon from '../../../ui/Icon'
import { SectionHead } from '../../../ui/kit'
import { getSetting, setSetting } from '../../../lib/db'
import { DEFAULT_REVIEW_CAP, REVIEW_CAP_KEY, REVIEW_CAP_OPTIONS } from '../../../lib/reviewCap'
import { setBotEvalBar, setConfirmMove, useBotEvalBar, useConfirmMove } from '../../../ui/movePrefs'
import { openShortcuts } from '../../../ui/hotkeys'
import { box } from './styles'
import { t } from '../../../i18n'

/** Entrenamiento: tope de repasos al día (MEJ-006), confirmar jugada (MEJ-009) y atajos de teclado (MEJ-008). */
export default function StudySection() {
  const [cap, setCap] = useState<number | null>(null)
  const confirm = useConfirmMove()
  const evalBar = useBotEvalBar()
  useEffect(() => {
    void getSetting<number>(REVIEW_CAP_KEY, DEFAULT_REVIEW_CAP).then(setCap)
  }, [])
  return (
    <section className={box}>
      <SectionHead icon="refresh" color="var(--color-endgames)">{t('Entrenamiento')}</SectionHead>
      <h3 className="font-semibold">{t('Repasos máximos al día')}</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Repasos máximos al día')}>
        {REVIEW_CAP_OPTIONS.map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={cap === n}
            className={`figure grid h-12 min-w-14 place-items-center rounded-[14px] border-2 px-3 text-lg ${cap === n ? 'border-brand bg-brand-soft' : 'border-gray-700'}`}
            aria-label={n ? String(n) : t('Sin tope')}
            onClick={() => {
              setCap(n)
              void setSetting(REVIEW_CAP_KEY, n)
            }}
          >
            {n || '∞'}
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-400">{t('Lo que pase del tope sale los días siguientes.')}</p>
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-[var(--color-brand)]" checked={confirm} onChange={(e) => setConfirmMove(e.target.checked)} />
        {t('Confirmar cada jugada (puzzles con rating y partidas)')}
      </label>
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-[var(--color-brand)]" checked={evalBar} onChange={(e) => setBotEvalBar(e.target.checked)} />
        {t('Barra de ventaja al jugar contra el entrenador')}
      </label>
      <button className="btn hidden pointer-fine:inline-flex" onClick={openShortcuts}>
        <Icon name="bolt" size={18} /> {t('Atajos de teclado')}
        <kbd className="rounded-[6px] bg-gray-700 px-1.5 text-xs font-bold">?</kbd>
      </button>
    </section>
  )
}
