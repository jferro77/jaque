import { useMemo, useState } from 'react'
import { guidesInside, guidesMet } from '../../content/guideIndex'
import { guideForRep, startOfRep } from '../../content/openingIndex'
import type { Color } from '../../lib/chess'
import { fenAfterSans, prefix, sansOf } from '../../lib/guide'
import { fenKey } from '../../lib/repertoire'
import { t } from '../../i18n'
import { GameButton } from '../../ui/game'
import Icon from '../../ui/Icon'
import { HeroCard } from '../../ui/kit'
import Notice from '../../ui/Notice'
import MiniBoard from '../board/MiniBoard'
import { plyLabel } from './explorerData'
import { GuideCard } from './GuideCards'
import { PartList, Share } from './GuideParts'
import { useGuideProgress } from './guideStore'
import { parseRecall, recallPart, SURPRISE_PART, usePractice, useReplies, useYourGames, type LineState } from './openingPractice'
import { MasteryCard, YourGamesCard } from './PracticeCards'
import RecallRun from './RecallRun'
import { startRep } from './repertoireStore'
import SurpriseRun from './SurpriseRun'

/** La ficha de un repertorio del curso: qué dominas, qué te falta y dónde te saliste en tus partidas. */
export default function RepSheet({
  id,
  part,
  level,
  onPart,
  onLine,
  onExit,
  onPlay,
  onGame,
  onGuide,
}: {
  id: string
  /** Lo que se practica: una línea de memoria (`recallPart`) o «sorpresa»; sin él, la ficha. */
  part?: string
  level: number
  onPart: (part?: string) => void
  /** Aprender una línea con el entrenador de siempre. */
  onLine: (lineId: string) => void
  onExit: () => void
  onPlay: (fen: string, color: Color, title: string) => void
  onGame: (id: string, ply: number) => void
  /** Abrir la guía a fondo de una parte del repertorio. */
  onGuide: (id: string) => void
}) {
  const practice = usePractice(id)
  const progress = useGuideProgress(id)
  const replies = useReplies(practice?.book)
  const games = useYourGames(practice?.book)
  const [starting, setStarting] = useState(false)
  const start = startOfRep(id)
  const fen = useMemo(() => start && fenAfterSans(start), [start])

  if (practice === undefined || !progress) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (practice === null)
    return (
      <Notice title={t('Esa apertura no existe')} icon="openings" actions={[{ label: t('Ir a Aperturas'), primary: true, onClick: onExit }]}>
        {t('Puede que el enlace esté mal escrito.')}
      </Notice>
    )
  const { guide } = practice.book
  const open = (l: LineState) => (l.state === 'new' ? onLine(l.id) : onPart(recallPart(l.line)))
  const play = (f: string) => onPlay(f, guide.color, guide.name)

  if (part === SURPRISE_PART)
    return (
      <SurpriseRun
        practice={practice}
        seen={progress.done}
        level={level}
        onExit={() => onPart()}
        onPlay={play}
        onLearn={(line) => onLine(practice.lines.find((l) => l.line.id === line.id)!.id)}
      />
    )
  const recall = part ? parseRecall(part, guide.lines) : null
  if (recall) return <RecallRun key={part} practice={practice} {...recall} lines={practice.lines} onExit={() => onPart()} onLine={open} onPlay={play} />

  // La de su propia apertura, primero.
  const own = guideForRep(id)
  const deeper = [...new Set([...guidesInside(guide.color, guide.lines), ...guidesMet(guide.color, guide.lines)])].sort((a, b) => Number(b.id === own) - Number(a.id === own))
  const mine = practice.lines.some((l) => l.since !== undefined)
  return (
    <div className="space-y-5" data-testid="rep-sheet">
      <button className="btn btn-ghost -ml-2 min-h-11 text-gray-400" onClick={onExit}>
        <Icon name="back" size={18} /> {t('Aperturas')}
      </button>
      <HeroCard color="var(--color-openings)" icon="openings" className="animate-rise">
        <div className="flex items-center gap-4">
          <MiniBoard fen={fen ?? fenAfterSans(guide.lines[0].san)} orientation={guide.color} size={112} className="shadow-lg" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{guide.name}</h1>
            <p className="mt-1 text-sm font-semibold text-white/80">{guide.color === 'white' ? t('Con blancas') : t('Con negras')}</p>
          </div>
        </div>
        {guide.lead && <p className="mt-3 text-[15px] text-white/90">{guide.lead}</p>}
        {!mine && (
          <div className="mt-4">
            <GameButton
              icon="bolt"
              className="w-full sm:w-auto"
              onClick={() => {
                if (starting) return
                setStarting(true)
                startRep(id).then(onLine, (e) => {
                  console.error('[jaque] Empezar apertura:', e)
                  setStarting(false)
                })
              }}
            >
              {t('Empezar')}
            </GameButton>
          </div>
        )}
      </HeroCard>
      {mine && <MasteryCard lines={practice.lines} onLine={open} onSurprise={() => onPart(SURPRISE_PART)} />}
      <YourGamesCard games={games} practice={practice} onPractice={(line, from) => onPart(recallPart(line, from))} onGame={onGame} />
      {deeper.length > 0 && (
        <section className="space-y-3" aria-labelledby="deeper-title">
          <h2 id="deeper-title" className="text-xl">
            {t('Una parte, a fondo')}
          </h2>
          {deeper.map((g) => (
            <GuideCard key={g.id} g={g} onOpen={onGuide} />
          ))}
        </section>
      )}
      <section className="space-y-3" aria-labelledby="replies-title">
        <h2 id="replies-title" className="text-xl">
          {t('¿Y si me juega esto?')}
        </h2>
        <PartList
          guide={guide}
          onPart={(key) => open(practice.lines.find((l) => l.line.id === key)!)}
          items={practice.lines.map(({ line, state }) => {
            const sans = sansOf(line.san)
            const at = line.from ? replies?.get(fenKey(fenAfterSans(prefix(line.san, line.from)))) : undefined
            const of = at?.reduce((a, [, n]) => a + n, 0) ?? 0
            const n = at?.find(([san]) => san === sans[line.from].replace(/[+#]/g, ''))?.[1] ?? 0
            return {
              key: line.id,
              title: line.name,
              fen: fenAfterSans(line.from ? prefix(line.san, line.from + 1) : line.san),
              mark: line.from ? plyLabel(line.from, sans[line.from]) : undefined,
              state,
              // De lo que no hay partidas no se dice nada.
              extra: n ? <Share share={{ pct: Math.round((100 * n) / of), of }} /> : undefined,
            }
          })}
        />
      </section>
    </div>
  )
}
