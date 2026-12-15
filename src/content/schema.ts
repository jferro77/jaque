/**
 * Esquema único de las lecciones (src/content/lessons/*.json).
 * Las jugadas se escriben en SAN inglesa (la que entiende chess.js);
 * la interfaz las muestra con letras españolas.
 * Todo lo que sea ajedrez lo comprueba `npm run validate:content` (chess.js + Stockfish).
 */

/** APE = aperturas: ideas, planes y trampas de los repertorios (no está en el temario de pilares). */
export type Pillar = 'TAC' | 'CAL' | 'FIN' | 'EST' | 'MED' | 'ANA' | 'APE'

export interface Lesson {
  /** Id estable del temario: N<nivel>-<PILAR>-<nn> */
  id: string
  title: string
  level: 1 | 2 | 3 | 4 | 5
  pillar: Pillar
  summary: string
  objectives: string[]
  /** Etiquetas de puzzles de Lichess para practicar después. */
  puzzleThemes?: string[]
  steps: LessonStep[]
}

interface StepBase {
  /** Texto principal del paso (explicación o enunciado). */
  text: string
  /** Flechas "e2e4" (de-a). */
  arrows?: string[]
  /** Casillas resaltadas. */
  highlights?: string[]
  orientation?: 'white' | 'black'
}

/** Explicación sobre una posición fija. */
export interface ExplainStep extends StepBase {
  type: 'explain'
  fen: string
}

/** Secuencia de jugadas que el alumno avanza paso a paso. */
export interface DemoStep extends StepBase {
  type: 'demo'
  fen: string
  moves: string[]
  /** Comentario tras cada jugada (mismo índice que `moves`; vacío = sin comentario). */
  notes?: string[]
}

/** "Adivina la jugada": el alumno juega las jugadas impares; las pares las responde el rival. */
export interface GuessStep extends StepBase {
  type: 'guess'
  fen: string
  solution: string[]
  /** Solo si la solución es de una jugada: otras jugadas igual de buenas que también se aceptan. */
  alsoAccept?: string[]
  /**
   * El enunciado pide una jugada concreta ("enroca", "cambia damas"…): el validador no avisa de otras
   * jugadas igual de buenas, porque no responden a lo que se pregunta.
   */
  exact?: boolean
  hint?: string
  /** Índice (desde 0) del objetivo de la lección que practica este ejercicio; marca ese objetivo al terminar. */
  objective?: number
  success: string
  /** Explicación si falla. */
  failure?: string
}

/** Pregunta de opción múltiple (con posición opcional). */
export interface QuizStep extends StepBase {
  type: 'quiz'
  fen?: string
  options: string[]
  answer: number
  /** Índice (desde 0) del objetivo de la lección que practica este quiz; marca ese objetivo al terminar. */
  objective?: number
  explanation: string
  /**
   * Por qué falla cada opción (mismo índice que `options`; la respuesta correcta va vacía). Se muestra al
   * elegirla mal en lugar del aviso genérico: breve (≤ 120 caracteres) y sin dar la respuesta.
   */
  why?: string[]
}

/** Objetivo de una práctica jugable (NEW-002). */
export type PlayGoal = 'win' | 'draw' | 'mate' | 'promote'

/**
 * Práctica jugable (NEW-002): el alumno juega la posición contra el motor a fuerza completa hasta cumplir
 * el objetivo. `mate`: dar mate · `win`: dar mate o dejar al rival con el rey solo contra tu dama o torre ·
 * `promote`: coronar sin que el rival se coma la pieza nueva · `draw`: no perder durante `maxMoves` jugadas
 * (o llegar antes a tablas). `maxMoves` cuenta las jugadas del alumno. El validador comprueba con
 * Stockfish que el objetivo se puede cumplir desde la posición inicial.
 */
export interface PlayStep extends StepBase {
  type: 'play'
  fen: string
  goal: PlayGoal
  /** Jugadas del alumno como máximo (obligatorio con `draw`: las que debe aguantar). */
  maxMoves?: number
  /** Bando del alumno: debe ser el que mueve en `fen`. */
  side: 'white' | 'black'
  /** Índice (desde 0) del objetivo de la lección que practica; marca ese objetivo al terminar. */
  objective?: number
  success: string
}

export type LessonStep = ExplainStep | DemoStep | GuessStep | QuizStep | PlayStep
