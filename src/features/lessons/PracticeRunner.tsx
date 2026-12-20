import { useEffect, useState } from 'react'
import { db, gradeCard } from '../../lib/db'
import { dayKey, XP } from '../../lib/xp'
import { parseLessonCardId, Rating } from '../../lib/srs'
import { loadLesson } from '../../content/lessons'
import type { Lesson, PlayStep } from '../../content/schema'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
import Play from './steps/PlayStep'
import { PRACTICES } from './practices'
import { t } from '../../i18n'
import { award } from '../gamification/store'
import SessionEnd from '../gamification/SessionEnd'
import { newSessionId, type SessionResult } from '../../lib/session'

/** Una práctica jugable suelta (pestaña «Prácticas»): se juega fuera de su lección y entra en el repaso. */
export default function PracticeRunner({ id, onExit, onOpen, onLesson }: { id: string; onExit: () => void; onOpen: (id: string) => void; onLesson: (id: string) => void }) {
  const ref = parseLessonCardId(id)
  const lessonId = ref?.lessonId
  const [loaded, setLoaded] = useState<{ id: string; lesson: Lesson | null } | null>(null)
  const [done, setDone] = useState(false)
  /** Diversión F5: resultado de la práctica para la pantalla de fin común. */
  const [result, setResult] = useState<SessionResult | null>(null)
  const [showEnd, setShowEnd] = useState(false)
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!lessonId) return
    loadLesson(lessonId).then(
      (lesson) => setLoaded({ id: lessonId, lesson }),
      () => setLoaded({ id: lessonId, lesson: null }),
    )
  }, [lessonId])
  const lesson = !lessonId ? null : loaded?.id === lessonId ? loaded.lesson : undefined
  const step = ref && lesson?.steps[ref.step]
  if (lesson === undefined) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (!ref || !lesson || step?.type !== 'play')
    return (
      <Notice title={t('Práctica no encontrada')} icon="lessons" actions={[{ label: t('Volver'), primary: true, onClick: onExit }]}>
        {t('Puede que el enlace sea antiguo o esté mal escrito.')}
      </Notice>
    )
  const k = PRACTICES.findIndex((p) => p.id === id)
  const next = PRACTICES[k + 1]
  const goNext = next
    ? () => {
        setDone(false)
        setShowEnd(false)
        setResult(null)
        onOpen(next.id)
      }
    : null
  if (done && result && showEnd)
    return (
      <SessionEnd
        result={result}
        primary={goNext ? { label: t('Siguiente práctica'), onClick: goNext } : { label: t('Volver a Prácticas'), onClick: onExit }}
        actions={[
          ...(goNext ? [{ label: t('Volver a Prácticas'), onClick: onExit }] : []),
          {
            label: t('Otra vez'),
            onClick: () => {
              setDone(false)
              setShowEnd(false)
              setResult(null)
              setRound((r) => r + 1)
            },
          },
        ]}
      >
        <p className="font-semibold text-gray-300">{lesson.title}</p>
      </SessionEnd>
    )
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <button className="btn btn-ghost -ml-2 px-2" onClick={onExit} aria-label={t('Volver a Prácticas')}>
          <Icon name="back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-400">
            {t('Práctica')} · {t('Nivel {id}', { id: lesson.level })}
          </p>
          <h1 className="text-2xl">
            <button className="text-left hover:underline" onClick={() => onLesson(lesson.id)} title={t('Abrir la lección')}>
              {lesson.title}
            </button>
          </h1>
        </div>
      </div>
      <Play
        key={`${id}#${round}`}
        step={step as PlayStep}
        allowSkip={false}
        onDone={() => setDone(true)}
        onResult={(first) => {
          void gradeCard('lesson', id, lesson.id, first ? Rating.Good : Rating.Hard).catch(() => {})
          // XP una vez al día por práctica (repetirla sigue contando para el repaso, no para el XP).
          const day = dayKey()
          void db.xp
            .where('day')
            .equals(day)
            .filter((e) => e.source === 'practice' && e.ref === id)
            .count()
            .then((n) => {
              const xp = n ? 0 : first ? XP.practice : XP.practice / 2
              if (xp) void award('practice', xp, id)
              setResult({ kind: 'practice', total: 1, firstTry: first ? 1 : 0, bestCombo: first ? 1 : 0, xp, id: newSessionId() })
            })
        }}
        footer={
          done &&
          result && (
            <button className="btn btn-primary min-h-12 w-full animate-pop rounded-full text-base" onClick={() => setShowEnd(true)} data-testid="practice-result">
              {t('Ver resultado')} <Icon name="arrow" size={18} />
            </button>
          )
        }
      />
    </div>
  )
}
