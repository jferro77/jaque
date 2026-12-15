import { useGami } from '../gamification/store'
import Coach from '../../ui/Coach'
import type { CoachMood } from '../../ui/coachPrefs'
import { t } from '../../i18n'

/** Lo que dice el entrenador según cómo va el día (racha, XP y hora). */
function message(g: NonNullable<ReturnType<typeof useGami>>): { text: string; mood: CoachMood } {
  const h = new Date().getHours()
  const hola = h < 6 ? t('¡Vaya horas!') : h < 13 ? t('¡Buenos días!') : h < 21 ? t('¡Buenas tardes!') : t('¡Buenas noches!')
  const s = g.streak
  const left = g.goal - g.xp.today
  if (g.xp.goalMet) return { text: t('¡Objetivo cumplido! Eres una máquina. ¿Otro puzzle?'), mood: 'celebra' }
  if (s.activeToday) return { text: t('¡Racha a salvo! Te faltan {left} XP para el objetivo.', { left }), mood: 'acierto' }
  if (s.current >= 3) return { text: `${hola} ${t('{n} días seguidos. ¡Que no se apague la llama!', { n: s.current })}`, mood: 'anima' }
  if (s.current > 0) return { text: `${hola} ${t('Un puzzle rapidito y la racha sigue viva.')}`, mood: 'anima' }
  return { text: `${hola} ${t('¿Empezamos con el puzzle del día?')}`, mood: 'explica' }
}

/** Inicio: el entrenador saluda con un mensaje según tu día. */
export default function CoachGreeting() {
  const g = useGami()
  if (!g) return null
  const m = message(g)
  return (
    <div className="flex items-end gap-3">
      <Coach size={68} mood={m.mood} className="shrink-0 animate-pop" />
      <p className="relative mb-2 animate-rise rounded-[20px] rounded-bl-[6px] bg-gray-800 px-4 py-3 font-display text-[17px] font-semibold leading-snug shadow-[var(--shadow-card)] ring-2 ring-brand/35">
        {m.text}
      </p>
    </div>
  )
}
