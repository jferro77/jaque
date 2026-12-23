import { t } from '../../i18n'
import type { View } from '../../lib/route'
import type { CoachMood } from '../../ui/coachPrefs'

export interface TourStep {
  id: string
  /** Pantalla que se enseña detrás. */
  view: View
  /** Zona iluminada: valor de `data-tour` (la primera visible de la lista). Sin zona, la tarjeta va centrada. */
  target?: string[]
  mood: CoachMood
  title: string
  text: string
}

/**
 * Recorrido por la app real. Análisis no se abre (arrancaría el motor, una descarga grande): se señala su pestaña, o
 * «Más» en el móvil.
 */
export const TOUR_STEPS: TourStep[] = [
  { id: 'welcome', view: { name: 'home' }, mood: 'celebra', title: t('Te damos la bienvenida a Jaque'), text: t('¿Damos una vuelta rápida? En un par de minutos sabrás dónde está todo.') },
  { id: 'next', view: { name: 'home' }, target: ['home-next'], mood: 'explica', title: t('Empieza siempre por aquí'), text: t('Este botón te lleva a lo siguiente que te conviene. Si no sabes qué hacer, púlsalo.') },
  { id: 'stats', view: { name: 'home' }, target: ['home-stats'], mood: 'anima', title: t('Racha, nivel y objetivo'), text: t('Practica cada día para mantener la llama. Con cada ejercicio ganas XP y subes de nivel.') },
  { id: 'plan', view: { name: 'home' }, target: ['home-plan'], mood: 'explica', title: t('Tu plan de hoy'), text: t('Unas pocas tareas elegidas para ti: lecciones, puzzles y repasos de lo que estás a punto de olvidar.') },
  { id: 'lessons', view: { name: 'lessons' }, target: ['lessons'], mood: 'explica', title: t('Lecciones'), text: t('El curso, por niveles. También tienes prácticas y partidas de grandes maestros.') },
  { id: 'puzzles', view: { name: 'puzzles' }, target: ['puzzle-modes'], mood: 'piensa', title: t('Puzzles'), text: t('Entrena a tu nivel, resuelve el puzzle del día, bate tus récords en los retos o mejora tu visión del tablero.') },
  { id: 'play', view: { name: 'match' }, target: ['play-modes'], mood: 'anima', title: t('Jugar y tus partidas'), text: t('Juega contra el entrenador. En «Tus partidas» puedes analizarlas y aprender de tus errores.') },
  { id: 'openings', view: { name: 'openings' }, target: ['openings'], mood: 'explica', title: t('Aperturas'), text: t('Elige con qué empezar tus partidas y practica esas jugadas hasta que te salgan solas.') },
  { id: 'analysis', view: { name: 'openings' }, target: ['nav-analysis', 'nav-more'], mood: 'piensa', title: t('Análisis'), text: t('Un tablero libre para probar jugadas: el motor Stockfish te dice cuáles son las mejores.') },
  { id: 'progress', view: { name: 'progress' }, target: ['progress'], mood: 'acierto', title: t('Tu progreso'), text: t('Tu nivel, tus logros, lo que vas desbloqueando y el tablón de tus amigos.') },
  { id: 'account', view: { name: 'account' }, target: ['account-tour'], mood: 'pista', title: t('Cuenta y ajustes'), text: t('Conecta Lichess o Chess.com y cambia el estilo, el idioma o el sonido. Desde aquí puedes volver a ver este tutorial.') },
  { id: 'end', view: { name: 'home' }, mood: 'celebra', title: t('¡Ya lo tienes!'), text: t('Pulsa «Continuar» cuando quieras y a disfrutar.') },
]
