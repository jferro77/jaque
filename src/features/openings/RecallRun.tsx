import { useState } from 'react'
import { fenAfterSans, guideTurn, sansOf, type GuideLine } from '../../lib/guide'
import { nextLine } from '../../lib/openingBook'
import { openingXp } from '../../lib/xp'
import { t } from '../../i18n'
import { GameButton } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import { award } from '../gamification/store'
import { EndFrame } from './GuideParts'
import { LineRun } from './GuideRun'
import { gradeRecall, repLine } from './guideStore'
import type { LineState, Practice } from './openingPractice'

/** Una línea de memoria, entera o desde donde te saliste en una partida, y al acabar la siguiente que toca. */
export default function RecallRun({
  practice,
  line,
  from,
  lines,
  onExit,
  onLine,
  onPlay,
}: {
  practice: Practice
  line: GuideLine
  /** Media jugada del rival desde la que se juega (0: desde el principio). */
  from: number
  /** Entre las que se busca la siguiente. */
  lines: LineState[]
  onExit: () => void
  onLine: (l: LineState) => void
  onPlay: (fen: string) => void
}) {
  const { guide } = practice.book
  const [score, setScore] = useState<{ ok: number; total: number } | null>(null)
  if (!score)
    return (
      <LineRun
        guide={guide}
        line={line}
        mode="recall"
        start={from}
        title={line.name}
        onExit={onExit}
        onDone={(errors) => {
          const total = sansOf(line.san).filter((_, i) => i >= from && guideTurn(guide.color, i)).length
          setScore({ ok: total - errors.size, total })
          juice(errors.size ? 'tap' : 'level')
          const { id } = repLine(guide, line)
          void gradeRecall(id, errors, { from }).catch((e) => console.error('[jaque] Repaso:', e))
          void award('opening', openingXp(total - errors.size), id, { oncePerDay: true })
        }}
      />
    )
  const state = practice.lines.find((l) => l.line.id === line.id)
  const next = nextLine(lines.filter((l) => l.line.id !== line.id))
  return (
    <EndFrame title={line.name} san={line.san} guide={guide} onExit={onExit}>
      <CoachSays mood={score.ok === score.total ? 'celebra' : 'acierto'} tone="ok" title={t('¡Hecho!')} size={44}>
        <p className="figure text-2xl text-ok" data-testid="recall-score">
          {score.ok}/{score.total}
        </p>
        {score.ok < score.total && state?.state !== 'new' && <p>{t('Los fallos volverán antes en tu repaso.')}</p>}
      </CoachSays>
      {state?.state === 'new' ? (
        <GameButton icon="book" className="w-full" onClick={() => onLine(state)}>
          {t('Aprender esta respuesta')}
        </GameButton>
      ) : next ? (
        <GameButton icon="bolt" className="w-full" onClick={() => onLine(next)}>
          {t('Siguiente: {name}', { name: next.line.name })}
        </GameButton>
      ) : (
        <GameButton icon="crown" className="w-full" onClick={onExit}>
          {t('Volver a la apertura')}
        </GameButton>
      )}
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => setScore(null)}>
          <Icon name="refresh" size={18} /> {t('Repetir')}
        </button>
        <button className="btn" onClick={() => onPlay(fenAfterSans(line.san))}>
          <Icon name="swords" size={18} /> {t('Seguir jugando')}
        </button>
      </div>
    </EndFrame>
  )
}
