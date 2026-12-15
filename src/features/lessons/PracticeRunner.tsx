import { useEffect, useState } from 'react'
import { gradeCard } from '../../lib/db'
import { parseLessonCardId, Rating } from '../../lib/srs'
import { loadLesson } from '../../content/lessons'
import type { Lesson, PlayStep } from '../../content/schema'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
import Play from './steps/PlayStep'
import { PRACTICES } from './practices'
import { t } from '../../i18n'

/** Una práctica jugable suelta (pestaña «Prácticas»): se juega fuera de su lección y entra en el repaso. */
export default function PracticeRunner({ id, onExit, onOpen, onLesson }: { id: string; onExit: () => void; onOpen: (id: string) => void; onLesson: (id: string) => void }) {
  const ref = parseLessonCardId(id)
  const lessonId = ref?.lessonId
  const [loaded, setLoaded] = useState<{ id: string; lesson: Lesson | null } | null>(null)
  const [done, setDone] = useState(false)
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
        key={id}
        step={step as PlayStep}
        allowSkip={false}
        onDone={() => setDone(true)}
        onResult={(first) => void gradeCard('lesson', id, lesson.id, first ? Rating.Good : Rating.Hard).catch(() => {})}
        footer={
          done && (
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              {next && (
                <button
                  className="btn btn-primary min-h-12 flex-1 gap-1.5 rounded-full text-base animate-pop"
                  onClick={() => {
                    setDone(false)
                    onOpen(next.id)
                  }}
                >
                  {t('Siguiente práctica')} <Icon name="arrow" size={18} />
                </button>
              )}
              <button className={`btn min-h-12 flex-1 rounded-full ${next ? '' : 'btn-primary'}`} onClick={onExit}>
                {t('Volver a Prácticas')}
              </button>
            </div>
          )
        }
      />
    </div>
  )
}
