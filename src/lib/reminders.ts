import { t } from '../i18n/index.ts'
/**
 * Recordatorios (lógica pura): decide qué notificaciones programar y cuándo.
 * Lo usan las notificaciones locales de Capacitor (se programan varios días), la PWA (temporizadores y
 * sincronización periódica del service worker) y, con la misma idea, la función de Web Push del servidor.
 */

export type ReminderKind = 'streak' | 'daily' | 'reviews'

export interface ReminderSettings {
  enabled: boolean
  streak: { on: boolean; hour: number }
  daily: { on: boolean; hour: number }
  reviews: { on: boolean; hour: number }
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: false,
  streak: { on: true, hour: 20 },
  daily: { on: true, hour: 9 },
  reviews: { on: true, hour: 18 },
}

export interface ReminderState {
  /** Ya hubo actividad hoy (racha a salvo). */
  activeToday: boolean
  dailyDoneToday: boolean
  streak: number
  freezes: number
  /** Repasos pendientes ahora mismo (puzzles + aperturas + errores). */
  due: number
  /** Entrenador elegido (firma el aviso). */
  coach?: string
}

export interface Reminder {
  /** Entero estable por tipo y día (Capacitor necesita ids numéricos). */
  id: number
  kind: ReminderKind
  at: number
  title: string
  body: string
  /** Pantalla que abre al tocarla. */
  go: 'home' | 'daily' | 'review' | 'recall'
}

const KIND_N: Record<ReminderKind, number> = { streak: 1, daily: 2, reviews: 3 }

function reminderId(kind: ReminderKind, d: Date): number {
  return (d.getFullYear() % 100) * 100000 + (d.getMonth() + 1) * 1000 + d.getDate() * 10 + KIND_N[kind]
}

/** Nombre del entrenador que firma los avisos (Diversión F8: avisos con su personalidad). */
export const coachName = (id?: string) => (id ? id[0].toUpperCase() + id.slice(1) : 'Vera')

export function reminderText(kind: ReminderKind, s: Pick<ReminderState, 'streak' | 'freezes' | 'due'>, today: boolean, coach?: string) {
  const who = coachName(coach)
  switch (kind) {
    case 'streak':
      return s.streak > 0
        ? {
            title: `🔥 ${s.streak === 1 ? t('{coach}: ¡no dejes que se apague tu llama!', { coach: who }) : t('{coach}: ¡tu racha de {n} días está en peligro!', { coach: who, n: s.streak })}`,
            body: s.freezes > 0 && today ? t('Tienes un congelador, pero no lo gastemos: un puzzle y la salvamos juntos.') : t('Un puzzle o una lección y la salvamos. Te espero.'),
          }
        : { title: `♞ ${t('{coach}: ¿echamos una partidita mental?', { coach: who })}`, body: t('Cinco minutos al día marcan la diferencia. ¡Empezamos una racha hoy!') }
    case 'daily':
      return { title: `🧩 ${t('{coach}: te he guardado el puzzle del día', { coach: who })}`, body: t('¿Lo sacas a la primera? Yo creo que sí.') }
    case 'reviews':
      return {
        title: `🛟 ${t('{coach}: hay cosas a punto de olvidarse', { coach: who })}`,
        body: s.due > 0 && today ? (s.due === 1 ? t('1 repaso y vuelve a brillar. ¡Al rescate!') : t('{n} repasos y vuelven a brillar. ¡Al rescate!', { n: s.due })) : t('Un repaso corto y no se te escapa nada.'),
      }
  }
}

/**
 * Recordatorios de hoy (si aún no ha pasado la hora y siguen haciendo falta) y de los próximos `days - 1` días.
 * Para los días futuros se supone que no habrá actividad; al practicar se vuelve a calcular.
 */
export function planReminders(now: Date, settings: ReminderSettings, state: ReminderState, days = 7): Reminder[] {
  if (!settings.enabled) return []
  const out: Reminder[] = []
  for (let i = 0; i < days; i++) {
    const today = i === 0
    for (const kind of ['daily', 'reviews', 'streak'] as ReminderKind[]) {
      const cfg = settings[kind]
      if (!cfg.on) continue
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, cfg.hour, 0, 0, 0)
      if (at.getTime() <= now.getTime()) continue
      if (today) {
        if (kind === 'streak' && state.activeToday) continue
        if (kind === 'daily' && state.dailyDoneToday) continue
        if (kind === 'reviews' && state.due === 0) continue
      } else if (kind === 'reviews' && i > 1) {
        // Más allá de mañana no se sabe si habrá repasos: no se programan.
        continue
      }
      // Días futuros: se supone que se practica cada día hasta entonces (si no, se recalcula al abrir).
      const s = today ? state : { ...state, streak: state.streak + i - (state.activeToday ? 1 : 0), due: 0 }
      out.push({
        id: reminderId(kind, at),
        kind,
        at: at.getTime(),
        ...reminderText(kind, s, today, state.coach),
        go: kind === 'daily' ? 'daily' : kind === 'reviews' ? 'recall' : 'home',
      })
    }
  }
  return out.sort((a, b) => a.at - b.at)
}
