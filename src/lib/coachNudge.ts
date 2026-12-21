import { t } from '../i18n/index.ts'
import type { StreakState } from './streak.ts'
import { TANDA_DEFAULT, TANDA_MAX } from './memory.ts'

/*
 * Diversión F8 · Lo que dice el entrenador en Inicio: un solo aviso, el más urgente, con su gesto y (si toca) la
 * acción que lo resuelve. Sin culpa: anima, nunca riñe. Lógica pura (la pantalla solo la pinta).
 */

export type NudgeMood = 'explica' | 'acierto' | 'pista' | 'celebra' | 'anima'
export type NudgeAction = 'repair' | 'daily' | 'recall' | 'lessons'

export interface NudgeInput {
  hour: number
  streak: Pick<StreakState, 'current' | 'longest' | 'activeToday' | 'atRisk' | 'freezes'>
  xpToday: number
  goal: number
  goalMet: boolean
  dailyDone: boolean
  /** Ejercicios a punto de olvidarse y repasos pendientes (lecciones y puzzles). */
  rescue: number
  due: number
  /** Cofres del camino listos sin abrir. */
  chests: number
  /** Racha que vuelve si se recupera (oferta de `repairOffer`), o null. */
  repair: { streak: number } | null
  /** Días desde la última actividad (0 = hoy). */
  away: number
}

export interface Nudge {
  kind: 'repair' | 'repairReady' | 'risk' | 'rescue' | 'chest' | 'comeback' | 'goal' | 'safe' | 'due' | 'hello'
  mood: NudgeMood
  text: string
  action?: NudgeAction
}

function hello(h: number): string {
  return h < 6 ? t('¡Vaya horas!') : h < 13 ? t('¡Buenos días!') : h < 21 ? t('¡Buenas tardes!') : t('¡Buenas noches!')
}

export function coachNudge(i: NudgeInput): Nudge {
  const s = i.streak
  if (i.repair && i.goalMet)
    return { kind: 'repairReady', mood: 'celebra', text: t('¡Objetivo cumplido! Te devuelvo tu racha de {n} días.', { n: i.repair.streak }), action: 'repair' }
  if (i.repair)
    return { kind: 'repair', mood: 'anima', text: t('Ayer se apagó la llama. Cumple hoy el objetivo y recuperas tu racha de {n} días.', { n: i.repair.streak }) }
  if (s.atRisk && i.hour >= 18)
    return {
      kind: 'risk',
      mood: 'anima',
      text: s.freezes > 0 ? t('¡Tu racha de {n} días está en peligro! Tienes congelador, pero mejor no gastarlo.', { n: s.current }) : t('¡Tu racha de {n} días está en peligro! Un puzzle y a salvo.', { n: s.current }),
      action: 'daily',
    }
  // Diversión F9: con muchas pendientes (p. ej. 300 tras una pausa) la cifra abruma; se propone una sola tanda.
  if (i.rescue > 0)
    return {
      kind: 'rescue',
      mood: 'pista',
      text:
        i.rescue === 1
          ? t('Algo está a punto de olvidarse. ¡Al rescate!')
          : i.rescue <= TANDA_MAX
            ? t('{n} cosas a punto de olvidarse. ¡Al rescate!', { n: i.rescue })
            : t('Hay cosas que se te escapan. Rescata {n} y listo por hoy.', { n: TANDA_DEFAULT }),
      action: 'recall',
    }
  if (i.chests > 0) return { kind: 'chest', mood: 'celebra', text: t('Tienes un cofre esperando en el mapa. ¡Ábrelo!'), action: 'lessons' }
  if (!s.activeToday && i.away >= 3 && s.longest > 0) return { kind: 'comeback', mood: 'celebra', text: t('¡Has vuelto! Empezamos suave: el puzzle del día.'), action: 'daily' }
  if (i.goalMet) return { kind: 'goal', mood: 'celebra', text: t('¡Objetivo cumplido! Eres una máquina. ¿Otro puzzle?') }
  if (s.activeToday) return { kind: 'safe', mood: 'acierto', text: t('¡Racha a salvo! Te faltan {left} XP para el objetivo.', { left: Math.max(0, i.goal - i.xpToday) }) }
  if (i.due > 0) return { kind: 'due', mood: 'pista', text: `${hello(i.hour)} ${t('{n} repasos te esperan.', { n: i.due })}`, action: 'recall' }
  if (s.current >= 3) return { kind: 'hello', mood: 'anima', text: `${hello(i.hour)} ${t('{n} días seguidos. ¡Que no se apague la llama!', { n: s.current })}` }
  if (s.current > 0) return { kind: 'hello', mood: 'anima', text: `${hello(i.hour)} ${t('Un puzzle rapidito y la racha sigue viva.')}` }
  return { kind: 'hello', mood: 'explica', text: `${hello(i.hour)} ${i.dailyDone ? t('¿Seguimos?') : t('¿Empezamos con el puzzle del día?')}`, action: i.dailyDone ? undefined : 'daily' }
}
