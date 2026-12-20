import curriculum from '../../content/curriculum.json'
import { themeName } from '../../lib/puzzles'
import type { Mission } from '../../lib/weekly'
import type { IconName } from '../../ui/Icon'
import { t } from '../../i18n'

/** NEW-013: glifo y frase de cada misión del reto semanal. */
const titles = new Map(curriculum.map((c) => [c.id, c.title]))

export const missionIcon = (m: Mission): IconName =>
  m.kind === 'lesson' ? 'lessons' : m.kind === 'puzzles' ? 'puzzles' : m.kind === 'game' ? 'knight' : m.convert ? 'trophy' : 'play'

/** Frase de la misión (en la tarea sugerida y en la etiqueta accesible del anillo). */
export function missionTitle(m: Mission, theme: string): string {
  switch (m.kind) {
    case 'lesson':
      return m.lessonId && titles.get(m.lessonId) ? t('Lección: {title}', { title: titles.get(m.lessonId)! }) : t('Una lección de {theme}', { theme: themeName(theme).toLowerCase() })
    case 'puzzles':
      return t('{n} puzzles de {theme}', { n: m.total - m.done, theme: themeName(theme).toLowerCase() })
    case 'practice':
      return m.practiceId ? t('Una práctica jugable') : m.convert ? t('Remata 1 ventaja de tus partidas') : t('Una práctica jugable')
    case 'game':
      return t('Juega una partida contra el entrenador')
  }
}

