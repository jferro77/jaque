import { useEffect, useState } from 'react'
import type { Color } from '../../lib/chess'
import Notice from '../../ui/Notice'
import { t } from '../../i18n'
import { currentLevel } from '../plan/level'
import { lineLevel } from './explorerData'
import { TrainSession } from './OpeningTrainer'
import { findLine } from './practiceLines'

/** Practica una sola línea (la que toca tras una de tus partidas) y, al acabar, sigue jugando desde ahí. */
export default function LinePractice({
  lineId,
  onExit,
  onPlay,
  onLesson,
  onGuide,
}: {
  lineId: string
  onExit: () => void
  onPlay: (fen: string, color: Color, title: string) => void
  onLesson?: (id: string) => void
  onGuide?: (id: string) => void
}) {
  const [found, setFound] = useState<Awaited<ReturnType<typeof findLine>>>()
  const [level, setLevel] = useState(1)
  useEffect(() => {
    findLine(lineId).then(setFound, () => setFound(null))
    currentLevel().then((l) => setLevel(l.level.id), () => {})
  }, [lineId])

  if (found === undefined) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (found === null)
    return (
      <Notice title={t('Esta línea ya no está')} icon="openings" actions={[{ label: t('Volver'), primary: true, onClick: onExit }]}>
        {t('Puede que la quitaras de tu repertorio.')}
      </Notice>
    )
  const { line, own, learned } = found
  return (
    <TrainSession
      line={line}
      learn={!learned}
      free={!own}
      dataLevel={lineLevel(line, level)}
      onLesson={onLesson}
      onGuide={onGuide}
      onExit={onExit}
      onPlay={(fen) => onPlay(fen, line.color, line.name.split(' — ')[0])}
    />
  )
}
