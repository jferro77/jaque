import { useGami } from '../gamification/store'
import Coach from '../../ui/Coach'
import type { CoachMood } from '../../ui/coachPrefs'
import { t } from '../../i18n'

/** Lo que dice el entrenador según cómo va el día (racha, XP y hora). */
function message(g: NonNullable<ReturnType<typeof useGami>>): { text: string; mood: CoachMood } {
  const h = new Date().getHours()
  const hola = h < 6 ? t('¡Vaya horas! 🌙') : h < 13 ? t('¡Buenos días!') : h < 21 ? t('¡Buenas tardes!') : t('¡Buenas noches!')
  const s = g.streak
  const left = g.goal - g.xp.today
  if (g.xp.goalMet) return { text: t('¡Objetivo de hoy cumplido! Eres una máquina 💪 Si te apetece, otro puzzle no hace daño.'), mood: 'celebra' }
  if (s.activeToday) return { text: t('¡Racha a salvo! 🔥 Te faltan {left} XP para el objetivo de hoy.', { left }), mood: 'acierto' }
  if (s.current >= 3) return { text: `${hola} ${t('Llevas {n} días seguidos 🔥 ¡No dejes que se apague la llama!', { n: s.current })}`, mood: 'anima' }
  if (s.current > 0) return { text: `${hola} ${t('Un puzzle rapidito y la racha sigue viva 😉')}`, mood: 'anima' }
  return { text: `${hola} ${t('¿Empezamos con el puzzle del día? 🧩')}`, mood: 'explica' }
}

/** Inicio: el entrenador saluda con un mensaje según tu día. */
export default function CoachGreeting() {
  const g = useGami()
  if (!g) return null
  const m = message(g)
  return (
    <div className="flex items-center gap-3">
      <Coach size={64} mood={m.mood} className="animate-pop" />
      <p className="relative animate-rise rounded-[18px] border-2 border-gray-700 bg-gray-800 px-4 py-2.5 font-bold leading-snug shadow-[var(--shadow-card)]">
        <span className="absolute -left-[9px] top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-gray-700 bg-gray-800" aria-hidden="true" />
        <span className="relative">{m.text}</span>
      </p>
    </div>
  )
}
